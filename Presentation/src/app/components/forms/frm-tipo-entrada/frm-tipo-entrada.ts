import { Component, inject, OnInit, signal } from '@angular/core';
import { form, FormField, FormRoot, maxLength, minLength, required, validate } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { TipoEntradaInput, TipoEntradaModel } from '../../../shared/models/tipo-entrada-model';

@Component({
  imports: [MatButtonModule, MatDialogModule, MatDividerModule, MatFormFieldModule, MatInputModule, FormRoot, FormField],
  selector: 'app-frm-tipo-entrada',
  styleUrl: './frm-tipo-entrada.css',
  templateUrl: './frm-tipo-entrada.html',
})
export class FrmTipoEntrada implements OnInit {
  dialogRef = inject(MatDialogRef<FrmTipoEntrada>);
  private readonly data = inject(MAT_DIALOG_DATA) as { titulo: string; data?: TipoEntradaModel; maxCupo: number };

  readonly titulo = this.data.titulo;
  readonly isEditing = this.data.data !== undefined;
  readonly minCupo = this.data.data?.vendidas ?? 0;   // RN-09
  readonly maxCupo = this.data.maxCupo;               // RN-06: lo que queda de capacidad

  objTipo = signal<TipoEntradaInput>({ nombre: '', precio: 0, cupo: 0 });

  frmTipo = form(this.objTipo, (s) => {
    required(s.nombre, { message: 'El nombre es obligatorio.' });
    minLength(s.nombre, 2, { message: 'El nombre debe tener al menos 2 caracteres.' });
    maxLength(s.nombre, 50, { message: 'El nombre no puede pasar de 50 caracteres.' });
    // RN-04: precio no negativo (0 = gratis)
    validate(s.precio, (context) => {
      const valor = Number(context.value());
      return !Number.isFinite(valor) || valor < 0
        ? { kind: 'precio', message: 'El precio debe ser 0 o mayor.' }
        : null;
    });
    validate(s.cupo, (context) => {
      const valor = Number(context.value());
      if (!Number.isInteger(valor) || valor < 0) {
        return { kind: 'cupo', message: 'El cupo debe ser un número entero, 0 o mayor.' };
      }
      if (valor < this.minCupo) {
        return { kind: 'vendidas', message: `No puede ser menor que las entradas vendidas (${this.minCupo}).` };
      }
      if (valor > this.maxCupo) {
        return { kind: 'capacidad', message: `Supera la capacidad disponible del lugar (máximo ${this.maxCupo}).` };
      }
      return null;
    });
  },
  {
    submission: {
      action: async () => this.guardar(),
    },
  });

  ngOnInit(): void {
    const tipo = this.data.data;
    if (tipo) {
      this.objTipo.set({ nombre: tipo.nombre, precio: Number(tipo.precio), cupo: tipo.cupo });
    }
  }

  private guardar(): void {
    const valores = this.objTipo();
    this.dialogRef.close({
      nombre: valores.nombre.trim(),
      precio: Number(valores.precio),
      cupo: Number(valores.cupo),
    } satisfies TipoEntradaInput);
  }
}