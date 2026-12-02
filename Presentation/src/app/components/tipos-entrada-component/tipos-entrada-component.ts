import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, effect, inject, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { EventoModel } from '../../shared/models/evento-model';
import { TipoEntradaInput, TipoEntradaModel } from '../../shared/models/tipo-entrada-model';
import { AuthService } from '../../shared/services/auth-service';
import { EventoService } from '../../shared/services/evento-service';
import { TipoEntradaService } from '../../shared/services/tipo-entrada-service';
import { FrmTipoEntrada } from '../forms/frm-tipo-entrada/frm-tipo-entrada';

@Component({
  imports: [MatButtonModule, MatIconModule, MatTooltipModule, RouterLink],
  selector: 'app-tipos-entrada-component',
  styleUrl: './tipos-entrada-component.css',
  templateUrl: './tipos-entrada-component.html',
})
export class TiposEntradaComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly dialog = inject(MatDialog);
  private readonly srvAuth = inject(AuthService);
  protected readonly srvEventos = inject(EventoService);
  protected readonly srvTipos = inject(TipoEntradaService);

  private idEvento = 0;
  readonly evento = signal<EventoModel | null>(null);
  readonly tipos = signal<TipoEntradaModel[]>([]);
  readonly pendiente = signal<TipoEntradaModel | null>(null);
  readonly procesando = signal(false);
  readonly mensaje = signal('');
  readonly mensajeError = signal('');

  readonly asignados = computed(() => this.tipos().reduce((suma, t) => suma + t.cupo, 0));
  readonly capacidad = computed(() => this.evento()?.capacidad ?? 0);
  readonly porcentaje = computed(() => this.capacidad() ? Math.min(100, Math.round(this.asignados() * 100 / this.capacidad())) : 0);
  readonly esDueno = computed(() => Number(this.srvAuth.usuario()?.sub) === this.evento()?.id_organizador);
  // RN-10: no se modifica un evento cancelado o finalizado
  readonly editable = computed(() => {
    const e = this.evento();
    return e !== null && this.esDueno() && e.estado !== 'cancelado' && !e.finalizado;
  });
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
    this.idEvento = Number(this.route.snapshot.paramMap.get('id'));
    this.srvEventos.buscarPorId(this.idEvento);
    this.srvTipos.buscarPorEvento(this.idEvento);
  }

  precio(valor: string): string {
    const numero = Number(valor);
    return numero === 0 ? 'Gratis' : '₡' + numero.toLocaleString('es-CR', { maximumFractionDigits: 0 });
  }

  abrirFormulario(tipo?: TipoEntradaModel): void {
    const otrosCupos = this.asignados() - (tipo?.cupo ?? 0);
    const dialogRef = this.dialog.open(FrmTipoEntrada, {
      width: '100%',
      maxWidth: '28rem',
      data: {
        titulo: tipo ? 'Editar tipo de entrada' : 'Nuevo tipo de entrada',
        data: tipo,
        maxCupo: Math.max(0, this.capacidad() - otrosCupos),
      },
      disableClose: true,
    });

    dialogRef.afterClosed().subscribe((datos: TipoEntradaInput | false | undefined) => {
      if (!datos) {
        return;
      }
      this.mensaje.set('');
      this.mensajeError.set('');

      this.srvTipos.guardar(datos, this.idEvento, tipo?.id_tipo_entrada).subscribe({
        next: (respuesta) => {
          this.mensaje.set(tipo ? `Se guardaron los cambios de "${respuesta.data.nombre}".` : `Se agregó "${respuesta.data.nombre}".`);
          this.srvTipos.tipos.reload();
        },
        error: (e: HttpErrorResponse) => {
          const detalle = Object.values(e.error?.errores ?? {}).join(' ');
          this.mensajeError.set(`${e.error?.error ?? 'No se pudo guardar el tipo de entrada.'} ${detalle}`.trim());
        },
      });
    });
  }

  pedirEliminar(tipo: TipoEntradaModel): void {
    this.mensaje.set('');
    this.mensajeError.set('');
    this.pendiente.set(tipo);
  }

  confirmarEliminar(): void {
    const tipo = this.pendiente();
    if (tipo === null) {
      return;
    }
    this.procesando.set(true);

    this.srvTipos.eliminar(tipo.id_tipo_entrada).subscribe({
      next: () => {
        this.mensaje.set(`Se borró "${tipo.nombre}".`);
        this.terminar();
      },
      error: (e: HttpErrorResponse) => {
        this.mensajeError.set(e.error?.error ?? 'No se pudo borrar el tipo de entrada.');
        this.terminar();
      },
    });
  }

  private terminar(): void {
    this.procesando.set(false);
    this.pendiente.set(null);
    this.srvTipos.tipos.reload();
  }
}