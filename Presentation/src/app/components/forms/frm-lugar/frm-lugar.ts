import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { form, FormField, FormRoot, maxLength, minLength, required, validate } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { LugarInput, LugarModel } from '../../../shared/models/lugar-model';
import { LugarService } from '../../../shared/services/lugar-service';

interface LugarForm {
  nombre: string;
  direccion: string;
  capacidad: string;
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
  selector: 'app-frm-lugar',
  styleUrl: './frm-lugar.css',
  templateUrl: './frm-lugar.html',
})
export class FrmLugar implements OnInit {
  private readonly dialogRef = inject(MatDialogRef<FrmLugar>);
  private readonly srvLugares = inject(LugarService);
  private readonly data = inject(MAT_DIALOG_DATA) as { titulo: string; data?: LugarModel };

  readonly titulo = this.data.titulo;

  readonly enviando = signal(false);
  readonly mensajeError = signal('');

  readonly objLugar = signal<LugarForm>({
    nombre: '',
    direccion: '',
    capacidad: '',
  });

  readonly frmLugar = form(
    this.objLugar,
    (s) => {
      required(s.nombre, { message: 'El nombre es obligatorio.' });
      minLength(s.nombre, 2, { message: 'Mínimo 2 caracteres.' });
      maxLength(s.nombre, 100, { message: 'Máximo 100 caracteres.' });
      required(s.direccion, { message: 'La dirección es obligatoria.' });
      minLength(s.direccion, 2, { message: 'Mínimo 2 caracteres.' });
      maxLength(s.direccion, 255, { message: 'Máximo 255 caracteres.' });

      validate(s.capacidad, ({ value }) => {
        const texto = value().trim();
        if (!texto) {
          return { kind: 'required', message: 'La capacidad es obligatoria.' };
        }
        if (!/^\d+$/.test(texto) || Number(texto) < 1 || Number(texto) > 2147483647) {
          return { kind: 'entero', message: 'Debe ser un número entero mayor que cero.' };
        }
        return null;
      });
    },
    {
      submission: {
        action: async () => this.guardar(),
      },
    },
  );

  ngOnInit(): void {
    const lugar = this.data.data;
    if (lugar) {
      this.objLugar.set({
        nombre: lugar.nombre,
        direccion: lugar.direccion,
        capacidad: String(lugar.capacidad),
      });
    }
  }

  private guardar(): void {
    this.mensajeError.set('');
    this.enviando.set(true);

    const valores = this.objLugar();
    const datos: LugarInput = {
      nombre: valores.nombre.trim(),
      direccion: valores.direccion.trim(),
      capacidad: Number(valores.capacidad.trim()),
    };

    const lugar = this.data.data;
    const peticion = lugar
      ? this.srvLugares.actualizar(lugar.id_lugar, datos)
      : this.srvLugares.crear(datos);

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