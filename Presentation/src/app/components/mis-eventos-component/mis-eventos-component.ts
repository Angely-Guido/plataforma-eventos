import { DatePipe, NgTemplateOutlet} from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { MatDialog } from '@angular/material/dialog';
import { FrmEvento, ResultadoFrmEvento } from '../forms/frm-evento/frm-evento';
import { Component, computed, effect, inject, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';

import { EventoModel } from '../../shared/models/evento-model';
import { Roles } from '../../shared/models/roles';
import { AuthService } from '../../shared/services/auth-service';
import { EventoService } from '../../shared/services/evento-service';

type Accion = 'publicar' | 'cancelar' | 'eliminar';

@Component({
  imports: [DatePipe, MatButtonModule, MatCardModule, MatIconModule, MatMenuModule, MatTooltipModule, RouterLink, NgTemplateOutlet],
  selector: 'app-mis-eventos-component',
  styleUrl: './mis-eventos-component.css',
  templateUrl: './mis-eventos-component.html',
})
export class MisEventosComponent implements OnInit {
  private readonly srvAuth = inject(AuthService);
  protected readonly srvEventos = inject(EventoService);
  private readonly dialog = inject(MatDialog);

  readonly limite = 10;
  readonly eventos = signal<EventoModel[]>([]);
  readonly total = signal(0);
  readonly pagina = signal(1);
  readonly pendiente = signal<{ accion: Accion; evento: EventoModel } | null>(null);
  readonly procesando = signal(false);
  readonly mensaje = signal('');
  readonly mensajeError = signal('');

  readonly esOrganizador = computed(() => this.srvAuth.usuario()?.id_rol === Roles.Organizador);
  readonly totalPaginas = computed(() => Math.max(1, Math.ceil(this.total() / this.limite)));
  readonly errorCarga = computed(() => {
    const error = this.srvEventos.misEventos.error() as HttpErrorResponse | undefined;
    return error ? (error.error?.error ?? 'No se pudieron cargar sus eventos.') : '';
  });

  readonly textos: Record<Accion, { pregunta: string; boton: string }> = {
    publicar: { pregunta: 'Una vez publicado, los clientes podrán comprar entradas.', boton: 'Sí, publicar' },
    cancelar: { pregunta: 'Se cancelarán también todas sus entradas confirmadas. No se puede deshacer.', boton: 'Sí, cancelar evento' },
    eliminar: { pregunta: 'El borrador se eliminará definitivamente.', boton: 'Sí, borrar' },
  };

  constructor() {
    effect(() => {
      if (this.srvEventos.misEventos.hasValue()) {
        const respuesta = this.srvEventos.misEventos.value();
        this.eventos.set(respuesta.data.items);
        this.total.set(respuesta.data.total);
      }
    });
  }

  ngOnInit(): void {
    this.cargar(1);
  }

  cargar(pagina: number): void {
    this.pagina.set(pagina);
    this.srvEventos.buscarMisEventos({ pagina: pagina, limite: this.limite });
  }

    abrirFormulario(evento?: EventoModel): void {
    const dialogRef = this.dialog.open(FrmEvento, {
      width: '100%',
      maxWidth: '40rem',
      data: { titulo: evento ? 'Editar evento' : 'Nuevo evento', data: evento },
      disableClose: true,
    });

    dialogRef.afterClosed().subscribe((resultado: ResultadoFrmEvento | false | undefined) => {
      if (!resultado) {
        return;
      }
      this.mensaje.set('');
      this.mensajeError.set('');

      this.srvEventos.guardar(resultado.datos, evento?.id_evento).subscribe({
        next: (respuesta) => {
          const guardado = respuesta.data;
          const texto = evento ? `Se guardaron los cambios de "${guardado.titulo}".` : `"${guardado.titulo}" se creó como borrador.`;
          if (resultado.banner === null) {
            this.mensaje.set(texto);
            this.cargar(this.pagina());
            return;
          }
          this.srvEventos.subirBanner(guardado.id_evento, resultado.banner).subscribe({
            next: () => {
              this.mensaje.set(texto);
              this.cargar(this.pagina());
            },
            error: (e: HttpErrorResponse) => {
              this.mensajeError.set(`${texto} Pero el banner no se pudo subir: ${e.error?.error ?? 'error desconocido'}`);
              this.cargar(this.pagina());
            },
          });
        },
        error: (e: HttpErrorResponse) => {
          const detalle = Object.values(e.error?.errores ?? {}).join(' ');
          this.mensajeError.set(`${e.error?.error ?? 'No se pudo guardar el evento.'} ${detalle}`.trim());
        },
      });
    });
  }

  // Lo que se muestra: "finalizado" se calcula por fecha y no es un estado de la BD
  estadoVisible(e: EventoModel): 'borrador' | 'publicado' | 'cancelado' | 'finalizado' {
    return e.estado !== 'cancelado' && e.finalizado ? 'finalizado' : e.estado;
  }

  puedeEditar(e: EventoModel): boolean {
    return e.estado !== 'cancelado' && !e.finalizado;
  }

  puedePublicar(e: EventoModel): boolean {
    return e.estado === 'borrador' && !e.finalizado;
  }

  puedeCancelar(e: EventoModel): boolean {
    return e.estado !== 'cancelado' && !e.finalizado;
  }

  puedeEliminar(e: EventoModel): boolean {
    return e.estado === 'borrador';
  }

  pedir(accion: Accion, evento: EventoModel): void {
    this.mensaje.set('');
    this.mensajeError.set('');
    this.pendiente.set({ accion, evento });
  }

  confirmar(): void {
    const p = this.pendiente();
    if (p === null) {
      return;
    }
    this.procesando.set(true);

    const peticion: Observable<{ ok: boolean; data: unknown }> =
      p.accion === 'publicar' ? this.srvEventos.publicar(p.evento.id_evento)
        : p.accion === 'cancelar' ? this.srvEventos.cancelar(p.evento.id_evento)
          : this.srvEventos.eliminar(p.evento.id_evento);

    peticion.subscribe({
      next: (respuesta) => {
        const titulo = p.evento.titulo;
        if (p.accion === 'publicar') {
          this.mensaje.set(`"${titulo}" quedó publicado.`);
        } else if (p.accion === 'cancelar') {
          const n = (respuesta.data as { entradas_canceladas: number }).entradas_canceladas;
          this.mensaje.set(`"${titulo}" quedó cancelado. Entradas canceladas: ${n}.`);
        } else {
          this.mensaje.set(`"${titulo}" se borró.`);
        }
        this.terminar();
      },
      error: (respuesta: HttpErrorResponse) => {
        this.mensajeError.set(respuesta.error?.error ?? 'No se pudo completar la acción.');
        this.terminar();
      },
    });
  }

  private terminar(): void {
    this.procesando.set(false);
    this.pendiente.set(null);
    this.cargar(this.pagina());
  }
}