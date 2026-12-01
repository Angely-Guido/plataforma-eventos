import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { form, FormField, FormRoot, maxLength, minLength, required } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { CategoriaInput, CategoriaModel } from '../../../shared/models/categoria-model';
import { CategoriaService } from '../../../shared/services/categoria-service';

interface CategoriaForm {
  nombre: string;
  descripcion: string;
}

@Component({
  imports: [
    FormField,
    FormRoot,
    MatButtonModule,
    MatDialogModule,
    MatDividerModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  selector: 'app-frm-categoria',
  styleUrl: './frm-categoria.css',
  templateUrl: './frm-categoria.html',
})
export class FrmCategoria implements OnInit {
  private readonly dialogRef = inject(MatDialogRef<FrmCategoria>);
  private readonly srvCategorias = inject(CategoriaService);
  private readonly data = inject(MAT_DIALOG_DATA) as { titulo: string; data?: CategoriaModel };

  readonly titulo = this.data.titulo;

  readonly enviando = signal(false);
  readonly mensajeError = signal('');

  readonly objCategoria = signal<CategoriaForm>({
    nombre: '',
    descripcion: '',
  });

  readonly frmCategoria = form(
    this.objCategoria,
    (s) => {
      required(s.nombre, { message: 'El nombre es obligatorio.' });
      minLength(s.nombre, 2, { message: 'Mínimo 2 caracteres.' });
      maxLength(s.nombre, 50, { message: 'Máximo 50 caracteres.' });
      maxLength(s.descripcion, 255, { message: 'Máximo 255 caracteres.' });
    },
    {
      submission: {
        action: async () => this.guardar(),
      },
    },
  );

  ngOnInit(): void {
    const categoria = this.data.data;
    if (categoria) {
      this.objCategoria.set({
        nombre: categoria.nombre,
        descripcion: categoria.descripcion ?? '',
      });
    }
  }

  private guardar(): void {
    this.mensajeError.set('');
    this.enviando.set(true);

    const valores = this.objCategoria();
    const datos: CategoriaInput = {
      nombre: valores.nombre.trim(),
      descripcion: valores.descripcion.trim(),
    };

    const categoria = this.data.data;
    const peticion = categoria
      ? this.srvCategorias.actualizar(categoria.id_categoria, datos)
      : this.srvCategorias.crear(datos);

    peticion.subscribe({
      next: (respuesta) => this.dialogRef.close(respuesta.data),
      error: (error: HttpErrorResponse) => {
        this.enviando.set(false);
        const detalle = Object.values(error.error?.errores ?? {}).join(' ');
        this.mensajeError.set(
          `${error.error?.error ?? 'No se pudo conectar con el servidor.'} ${detalle}`.trim(),
        );
      },
    });
  }
}