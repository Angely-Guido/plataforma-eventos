import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorIntl, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTooltipModule } from '@angular/material/tooltip';

import { PaginadorEs } from '../../shared/helpers/paginador-es';
import { CategoriaModel } from '../../shared/models/categoria-model';
import { CategoriaService } from '../../shared/services/categoria-service';
import { FrmCategoria } from '../forms/frm-categoria/frm-categoria';

@Component({
  imports: [MatButtonModule, MatIconModule, MatPaginatorModule, MatTooltipModule],
  providers: [{ provide: MatPaginatorIntl, useClass: PaginadorEs }],
  selector: 'app-categorias-component',
  styleUrl: './categorias-component.css',
  templateUrl: './categorias-component.html',
})
export class CategoriasComponent {
  private readonly dialog = inject(MatDialog);
  private readonly srvCategorias = inject(CategoriaService);

  readonly categorias = signal<CategoriaModel[]>([]);
  readonly total = signal(0);
  readonly pagina = signal(1);
  readonly limite = signal(10);
  readonly cargando = signal(true);
  readonly pendiente = signal<CategoriaModel | null>(null);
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

  abrirFormulario(categoria?: CategoriaModel): void {
    const dialogRef = this.dialog.open(FrmCategoria, {
      width: '100%',
      maxWidth: '28rem',
      data: {
        titulo: categoria ? 'Editar categoría' : 'Nueva categoría',
        data: categoria,
      },
      disableClose: true,
    });

    dialogRef.afterClosed().subscribe((guardada: CategoriaModel | false | undefined) => {
      if (!guardada) {
        return;
      }
      this.mensajeError.set('');
      this.mensaje.set(
        categoria
          ? `Se guardaron los cambios de la categoría ${guardada.nombre}.`
          : `Se creó la categoría ${guardada.nombre}.`,
      );
      this.cargar();
    });
  }

  pedirEliminar(categoria: CategoriaModel): void {
    this.mensaje.set('');
    this.mensajeError.set('');
    this.pendiente.set(categoria);
  }

  confirmarEliminar(): void {
    const categoria = this.pendiente();
    if (categoria === null) {
      return;
    }

    this.procesando.set(true);
    this.srvCategorias.eliminar(categoria.id_categoria).subscribe({
      next: () => {
        this.mensaje.set(`Se eliminó la categoría ${categoria.nombre}.`);
        this.terminar();
      },
      error: (error: HttpErrorResponse) => {
        this.mensajeError.set(error.error?.error ?? 'No se pudo eliminar la categoría.');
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
    this.srvCategorias.listar(this.pagina(), this.limite()).subscribe({
      next: (respuesta) => {
        this.categorias.set(respuesta.data.items);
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