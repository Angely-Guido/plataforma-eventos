import { Component, inject, OnInit, signal } from '@angular/core';
import { form, FormField, FormRoot, maxLength, minLength, required, validate } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';

import { EventoInput, EventoModel } from '../../../shared/models/evento-model';
import { EventoService } from '../../../shared/services/evento-service';

// Los select y los campos de fecha trabajan con texto; se convierten al guardar
interface EventoForm {
  titulo: string;
  descripcion: string;
  fecha_inicio: string;
  fecha_fin: string;
  id_categoria: string;
  id_lugar: string;
}

export interface ResultadoFrmEvento {
  datos: EventoInput;
  banner: File | null;
}

const TIPOS_BANNER = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BANNER = 2 * 1024 * 1024;

// "2027-01-15 19:00:00" <-> "2027-01-15T19:00" (formato del input datetime-local)
const aInput = (fecha: string) => fecha.slice(0, 16).replace(' ', 'T');
const aApi = (fecha: string) => fecha.replace('T', ' ') + ':00';

@Component({
  imports: [MatButtonModule, MatDialogModule, MatDividerModule, MatFormFieldModule, MatIconModule, MatInputModule,
    FormRoot, FormField],
  selector: 'app-frm-evento',
  styleUrl: './frm-evento.css',
  templateUrl: './frm-evento.html',
})
export class FrmEvento implements OnInit {
  dialogRef = inject(MatDialogRef<FrmEvento>);
  private readonly data = inject(MAT_DIALOG_DATA) as { titulo: string; data?: EventoModel };
  protected readonly srvEventos = inject(EventoService);

  readonly titulo = this.data.titulo;
  readonly isEditing = this.data.data !== undefined;
  readonly banner = signal<File | null>(null);
  readonly vistaPrevia = signal<string | null>(null);
  readonly errorBanner = signal('');

  objEvento = signal<EventoForm>({
    titulo: '',
    descripcion: '',
    fecha_inicio: '',
    fecha_fin: '',
    id_categoria: '',
    id_lugar: '',
  });

  frmEvento = form(this.objEvento, (s) => {
    required(s.titulo, { message: 'El título es obligatorio.' });
    minLength(s.titulo, 3, { message: 'El título debe tener al menos 3 caracteres.' });
    maxLength(s.titulo, 150, { message: 'El título no puede pasar de 150 caracteres.' });
    maxLength(s.descripcion, 2000, { message: 'La descripción no puede pasar de 2000 caracteres.' });
    required(s.fecha_inicio, { message: 'La fecha de inicio es obligatoria.' });
    required(s.fecha_fin, { message: 'La fecha de fin es obligatoria.' });
    // RN-03: fin posterior al inicio
    validate(s.fecha_fin, (context) => {
      const fin = context.value();
      const inicio = context.valueOf(s.fecha_inicio);
      return fin && inicio && fin <= inicio
        ? { kind: 'rango', message: 'La fecha de fin debe ser posterior a la de inicio.' }
        : null;
    });
    required(s.id_categoria, { message: 'Elija una categoría.' });
    required(s.id_lugar, { message: 'Elija un lugar.' });
  },
  {
    submission: {
      action: async () => this.guardar(),
    },
  });

  ngOnInit(): void {
    this.srvEventos.cargarOpciones();

    const evento = this.data.data;
    if (evento) {
      this.objEvento.set({
        titulo: evento.titulo,
        descripcion: evento.descripcion ?? '',
        fecha_inicio: aInput(evento.fecha_inicio),
        fecha_fin: aInput(evento.fecha_fin),
        id_categoria: String(evento.id_categoria),
        id_lugar: String(evento.id_lugar),
      });
      this.vistaPrevia.set(this.srvEventos.urlBanner(evento.imagen_banner));
    }
  }

  // Misma regla que el servidor: JPG, PNG o WEBP de máximo 2 MB
  elegirBanner(evento: Event): void {
    const archivo = (evento.target as HTMLInputElement).files?.[0] ?? null;
    this.errorBanner.set('');
    if (archivo === null) {
      return;
    }
    if (!TIPOS_BANNER.includes(archivo.type)) {
      this.errorBanner.set('El banner debe ser JPG, PNG o WEBP.');
      return;
    }
    if (archivo.size > MAX_BANNER) {
      this.errorBanner.set('El banner no puede pasar de 2 MB.');
      return;
    }
    this.banner.set(archivo);
    this.vistaPrevia.set(URL.createObjectURL(archivo));
  }

  private guardar(): void {
    const valores = this.objEvento();
    const resultado: ResultadoFrmEvento = {
      datos: {
        titulo: valores.titulo.trim(),
        descripcion: valores.descripcion.trim(),
        fecha_inicio: aApi(valores.fecha_inicio),
        fecha_fin: aApi(valores.fecha_fin),
        id_categoria: Number(valores.id_categoria),
        id_lugar: Number(valores.id_lugar),
      },
      banner: this.banner(),
    };
    this.dialogRef.close(resultado);
  }
}