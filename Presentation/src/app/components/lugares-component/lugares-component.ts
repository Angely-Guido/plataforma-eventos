import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorIntl, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTooltipModule } from '@angular/material/tooltip';

import { PaginadorEs } from '../../shared/helpers/paginador-es';
import { LugarModel } from '../../shared/models/lugar-model';
import { LugarService } from '../../shared/services/lugar-service';
import { FrmLugar } from '../forms/frm-lugar/frm-lugar';

@Component({
  imports: [MatButtonModule, MatIconModule, MatPaginatorModule, MatTooltipModule],
  providers: [{ provide: MatPaginatorIntl, useClass: PaginadorEs }],
  selector: 'app-lugares-component',
  styleUrl: './lugares-component.css',
  templateUrl: './lugares-component.html',
})
export class LugaresComponent {
  private readonly dialog = inject(MatDialog);
  private readonly srvLugares = inject(LugarService);

  readonly lugares = signal<LugarModel[]>([]);
  readonly total = signal(0);
  readonly pagina = signal(1);
  readonly limite = signal(10);
  readonly cargando = signal(true);
  readonly pendiente = signal<LugarModel | null>(null);
  readonly procesando = signal(false);
  readonly mensaje = signal('');
  readonly mensajeError = signal('');

  constructor() {
    this.cargar();
  }

  cambiarPagina(evento: PageEvent): void {
    this.pagina.set(evento.pageIndex + 1);
    this.limite.set(evento.pageSize);
    this.cargar();
  }

  abrirFormulario(lugar?: LugarModel): void {
    const dialogRef = this.dialog.open(FrmLugar, {
      width: '100%',
      maxWidth: '28rem',
      data: {
        titulo: lugar ? 'Editar lugar' : 'Nuevo lugar',
        data: lugar,
      },
      disableClose: true,
    });

    dialogRef.afterClosed().subscribe((guardado: LugarModel | false | undefined) => {
      if (!guardado) {
        return;
      }
      this.mensajeError.set('');
      this.mensaje.set(
        lugar
          ? `Se guardaron los cambios del lugar ${guardado.nombre}.`
          : `Se creó el lugar ${guardado.nombre}.`,
      );
      this.cargar();
    });
  }

  pedirEliminar(lugar: LugarModel): void {
    this.mensaje.set('');
    this.mensajeError.set('');
    this.pendiente.set(lugar);
  }

  confirmarEliminar(): void {
    const lugar = this.pendiente();
    if (lugar === null) {
      return;
    }

    this.procesando.set(true);
    this.srvLugares.eliminar(lugar.id_lugar).subscribe({
      next: () => {
        this.mensaje.set(`Se eliminó el lugar ${lugar.nombre}.`);
        this.terminar();
      },
      error: (error: HttpErrorResponse) => {
        this.mensajeError.set(error.error?.error ?? 'No se pudo eliminar el lugar.');
        this.terminar();
      },
    });
  }

  private terminar(): void {
    this.procesando.set(false);
    this.pendiente.set(null);
    this.cargar();
  }

  private cargar(): void {
    this.cargando.set(true);
    this.srvLugares.listar(this.pagina(), this.limite()).subscribe({
      next: (respuesta) => {
        this.lugares.set(respuesta.data.items);
        this.total.set(respuesta.data.total);
        this.cargando.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.mensajeError.set(error.error?.error ?? 'No se pudo conectar con el servidor.');
        this.cargando.set(false);
      },
    });
  }
}