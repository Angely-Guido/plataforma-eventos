import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, effect, inject, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { EventoModel } from '../../shared/models/evento-model';
import { Roles } from '../../shared/models/roles';
import { TipoEntradaModel } from '../../shared/models/tipo-entrada-model';
import { AuthService } from '../../shared/services/auth-service';
import { EntradaService } from '../../shared/services/entrada-service';
import { EventoService } from '../../shared/services/evento-service';
import { TipoEntradaService } from '../../shared/services/tipo-entrada-service';

@Component({
  imports: [DatePipe, MatButtonModule, MatCardModule, MatIconModule, RouterLink],
  selector: 'app-evento-detalle-component',
  styleUrl: './evento-detalle-component.css',
  templateUrl: './evento-detalle-component.html',
})
export class EventoDetalleComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly srvAuth = inject(AuthService);
  private readonly srvEntradas = inject(EntradaService);
  protected readonly srvEventos = inject(EventoService);
  protected readonly srvTipos = inject(TipoEntradaService);

  readonly maximo = 6;
  readonly evento = signal<EventoModel | null>(null);
  readonly tipos = signal<TipoEntradaModel[]>([]);
  readonly idTipo = signal<number | null>(null);
  readonly cantidad = signal(1);
  readonly comprando = signal(false);
  readonly comprada = signal(0);
  readonly mensajeError = signal('');

  readonly esCliente = computed(() => this.srvAuth.usuario()?.id_rol === Roles.Cliente);
  readonly tipoElegido = computed(() => this.tipos().find((t) => t.id_tipo_entrada === this.idTipo()) ?? null);
  readonly maxCantidad = computed(() => Math.min(this.maximo, this.tipoElegido()?.disponibles ?? this.maximo));
  readonly total = computed(() => Number(this.tipoElegido()?.precio ?? 0) * this.cantidad());
  readonly errorCarga = computed(() => {
    const error = this.srvEventos.eventoPorId.error() as HttpErrorResponse | undefined;
    return error ? (error.error?.error ?? 'No se pudo cargar el evento.') : '';
  });

  constructor() {
    effect(() => {
      if (this.srvEventos.eventoPorId.hasValue()) {
        this.evento.set(this.srvEventos.eventoPorId.value().data);
      }
    });

    effect(() => {
      if (this.srvTipos.tipos.hasValue()) {
        this.tipos.set(this.srvTipos.tipos.value().data);
      }
    });
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.srvEventos.buscarPorId(id);
    this.srvTipos.buscarPorEvento(id);
  }

  elegir(idTipo: number): void {
    this.idTipo.set(idTipo);
    this.cantidad.set(1);
    this.mensajeError.set('');
  }

  cambiarCantidad(cambio: number): void {
    this.cantidad.update((c) => Math.min(this.maxCantidad(), Math.max(1, c + cambio)));
  }

  // "15000.00" -> "₡15 000"; 0 -> "Gratis"
  precio(valor: string | number): string {
    const numero = Number(valor);
    return numero === 0 ? 'Gratis' : '₡' + numero.toLocaleString('es-CR', { maximumFractionDigits: 0 });
  }

  comprar(): void {
    const tipo = this.tipoElegido();
    if (tipo === null) {
      return;
    }
    this.comprando.set(true);
    this.mensajeError.set('');

    this.srvEntradas.comprar({ id_tipo_entrada: tipo.id_tipo_entrada, cantidad: this.cantidad() }).subscribe({
      next: (respuesta) => {
        this.comprada.set(respuesta.data.length);
        this.comprando.set(false);
        this.idTipo.set(null);
        this.srvTipos.tipos.reload();
      },
      error: (respuesta: HttpErrorResponse) => {
        this.mensajeError.set(respuesta.error?.error ?? 'No se pudo completar la compra.');
        this.comprando.set(false);
        this.srvTipos.tipos.reload();
      },
    });
  }
}