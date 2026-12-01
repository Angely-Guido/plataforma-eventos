import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, effect, inject, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { toDataURL } from 'qrcode';

import { EntradaModel } from '../../shared/models/entrada-model';
import { EntradaService } from '../../shared/services/entrada-service';

type Filtro = 'todas' | 'proximas' | 'usadas' | 'canceladas';

@Component({
  imports: [DatePipe, MatButtonModule, MatCardModule, MatIconModule, RouterLink],
  selector: 'app-mis-entradas-component',
  styleUrl: './mis-entradas-component.css',
  templateUrl: './mis-entradas-component.html',
})
export class MisEntradasComponent implements OnInit {
  protected readonly srvEntradas = inject(EntradaService);

  readonly diasCancelacion = 3;
  readonly filtros: { valor: Filtro; etiqueta: string }[] = [
    { valor: 'todas', etiqueta: 'Todas' },
    { valor: 'proximas', etiqueta: 'Próximas' },
    { valor: 'usadas', etiqueta: 'Usadas' },
    { valor: 'canceladas', etiqueta: 'Canceladas' },
  ];

  readonly entradas = signal<EntradaModel[]>([]);
  readonly qrs = signal<Record<string, string>>({});
  readonly filtro = signal<Filtro>('todas');
  readonly confirmando = signal<number | null>(null);
  readonly cancelando = signal(false);
  readonly qrGrande = signal<EntradaModel | null>(null);
  readonly mensaje = signal('');
  readonly mensajeError = signal('');

  readonly visibles = computed(() =>
    this.entradas().filter((e) => {
      switch (this.filtro()) {
        case 'proximas': return this.estado(e) === 'confirmada' && !this.yaPaso(e);
        case 'usadas': return this.estado(e) === 'usada';
        case 'canceladas': return this.estado(e) === 'cancelada';
        default: return true;
      }
    }),
  );

  readonly errorCarga = computed(() => {
    const error = this.srvEntradas.misEntradas.error() as HttpErrorResponse | undefined;
    return error ? (error.error?.error ?? 'No se pudieron cargar sus entradas.') : '';
  });

  constructor() {
    effect(() => {
      if (this.srvEntradas.misEntradas.hasValue()) {
        this.entradas.set(this.srvEntradas.misEntradas.value().data);
      }
    });

    // Dibuja un QR por cada entrada a partir de su código
    effect(() => {
      const lista = this.entradas();
      Promise.all(
        lista.map(async (e) => [e.codigo, await toDataURL(e.codigo, {
          width: 320,
          margin: 1,
          errorCorrectionLevel: 'M',
          color: { dark: '#2A123F', light: '#FFFFFF' },
        })] as const),
      ).then((pares) => this.qrs.set(Object.fromEntries(pares)));
    });
  }

  ngOnInit(): void {
    this.srvEntradas.buscarMias();
  }

  // "2026-12-20 09:00:00" -> Date local
  private fecha(texto: string): Date {
    return new Date(texto.replace(' ', 'T'));
  }

  estado(e: EntradaModel): 'confirmada' | 'usada' | 'cancelada' {
    if (e.estado === 'cancelada') return 'cancelada';
    return e.fecha_checkin ? 'usada' : 'confirmada';
  }

  yaPaso(e: EntradaModel): boolean {
    return this.fecha(e.fecha_fin).getTime() < Date.now();
  }

  puedeCancelar(e: EntradaModel): boolean {
    const limite = this.fecha(e.fecha_inicio).getTime() - this.diasCancelacion * 86_400_000;
    return this.estado(e) === 'confirmada' && Date.now() <= limite;
  }

  precio(valor: string): string {
    const numero = Number(valor);
    return numero === 0 ? 'Gratis' : '₡' + numero.toLocaleString('es-CR', { maximumFractionDigits: 0 });
  }

  cancelar(e: EntradaModel): void {
    this.cancelando.set(true);
    this.mensajeError.set('');

    this.srvEntradas.cancelar(e.id_entrada).subscribe({
      next: () => {
        this.cancelando.set(false);
        this.confirmando.set(null);
        this.mensaje.set(`Se canceló su entrada de ${e.evento}.`);
        this.srvEntradas.buscarMias();
      },
      error: (respuesta: HttpErrorResponse) => {
        this.cancelando.set(false);
        this.confirmando.set(null);
        this.mensajeError.set(respuesta.error?.error ?? 'No se pudo cancelar la entrada.');
      },
    });
  }
}