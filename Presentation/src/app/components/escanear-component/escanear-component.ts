import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import {
  CapacitorBarcodeScanner,
  CapacitorBarcodeScannerCameraDirection,
  CapacitorBarcodeScannerTypeHint,
} from '@capacitor/barcode-scanner';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { EventoService } from '../../shared/services/evento-service';
import { ValidacionService } from '../../shared/services/validacion-service';

interface Resultado {
  ok: boolean;
  mensaje: string;
}

@Component({
  imports: [MatButtonModule, MatIconModule],
  selector: 'app-escanear-component',
  styleUrl: './escanear-component.css',
  templateUrl: './escanear-component.html',
})
export class EscanearComponent {
  private readonly srvEventos = inject(EventoService);
  private readonly srvValidacion = inject(ValidacionService);

  readonly idEvento = signal(0);
  readonly codigoManual = signal('');
  readonly validando = signal(false);
  readonly resultado = signal<Resultado | null>(null);

  readonly eventos = computed(() => {
    if (!this.srvEventos.misEventos.hasValue()) {
      return [];
    }
    return this.srvEventos.misEventos
      .value()
      .data.items.filter((e) => e.estado === 'publicado' && !e.finalizado);
  });

  readonly errorCarga = computed(() => {
    const error = this.srvEventos.misEventos.error() as HttpErrorResponse | undefined;
    return error ? (error.error?.error ?? 'No se pudieron cargar sus eventos.') : '';
  });

  constructor() {
    this.srvEventos.buscarMisEventos({ pagina: 1, limite: 50 });
  }

  elegirEvento(valor: string): void {
    this.idEvento.set(Number(valor));
    this.resultado.set(null);
  }

  async escanear(): Promise<void> {
    if (this.idEvento() === 0 || this.validando()) {
      return;
    }
    this.resultado.set(null);

    try {
      const lectura = await CapacitorBarcodeScanner.scanBarcode({
        hint: CapacitorBarcodeScannerTypeHint.QR_CODE,
        scanInstructions: 'Apunte la cámara al código QR de la entrada.',
        cameraDirection: CapacitorBarcodeScannerCameraDirection.BACK,
        cancelButtonAccessibilityLabel: 'Cancelar el escaneo',
      });
      this.validar(lectura.ScanResult);
    } catch {
      this.resultado.set({ ok: false, mensaje: 'No se pudo usar la cámara. Revise el permiso e intente de nuevo.' });
    }
  }

  validarManual(): void {
    this.validar(this.codigoManual());
  }

  private validar(codigo: string): void {
    const limpio = codigo.trim();
    if (this.idEvento() === 0 || limpio === '') {
      return;
    }

    this.validando.set(true);
    this.srvValidacion.validar({ codigo: limpio, id_evento: this.idEvento() }).subscribe({
      next: (respuesta) => {
        const entrada = respuesta.data;
        const detalle = [entrada.tipo, entrada.evento].filter(Boolean).join(' · ');
        this.resultado.set({
          ok: true,
          mensaje: detalle ? `Entrada válida. ${detalle}.` : 'Entrada válida. Puede ingresar.',
        });
        this.codigoManual.set('');
        this.validando.set(false);
      },
      error: (error: HttpErrorResponse) => {
        const detalle = Object.values(error.error?.errores ?? {}).join(' ');
        this.resultado.set({
          ok: false,
          mensaje: `${error.error?.error ?? 'No se pudo conectar con el servidor.'} ${detalle}`.trim(),
        });
        this.validando.set(false);
      },
    });
  }
}