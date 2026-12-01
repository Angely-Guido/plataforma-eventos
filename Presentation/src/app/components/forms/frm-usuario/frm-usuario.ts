import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { email, form, FormField, FormRoot, maxLength, minLength, required, validate } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';

import { UsuarioInput, UsuarioModel } from '../../../shared/models/usuario-model';
import { UsuarioService } from '../../../shared/services/usuario-service';

interface UsuarioForm {
  nombre: string;
  apellidos: string;
  correo: string;
  contrasena: string;
  id_rol: string;
}

@Component({
  imports: [
    FormField,
    FormRoot,
    MatButtonModule,
    MatDialogModule,
    MatDividerModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
  ],
  selector: 'app-frm-usuario',
  styleUrl: './frm-usuario.css',
  templateUrl: './frm-usuario.html',
})
export class FrmUsuario implements OnInit {
  private readonly dialogRef = inject(MatDialogRef<FrmUsuario>);
  private readonly srvUsuarios = inject(UsuarioService);
  private readonly data = inject(MAT_DIALOG_DATA) as { titulo: string; data?: UsuarioModel };

  readonly titulo = this.data.titulo;
  readonly esEdicion = this.data.data !== undefined;
  readonly rolActual = this.data.data?.rol ?? '';

  readonly verContrasena = signal(false);
  readonly enviando = signal(false);
  readonly mensajeError = signal('');

  readonly objUsuario = signal<UsuarioForm>({
    nombre: '',
    apellidos: '',
    correo: '',
    contrasena: '',
    id_rol: '',
  });

  readonly frmUsuario = form(
    this.objUsuario,
    (s) => {
      required(s.nombre, { message: 'El nombre es obligatorio.' });
      minLength(s.nombre, 2, { message: 'Mínimo 2 caracteres.' });
      maxLength(s.nombre, 75, { message: 'Máximo 75 caracteres.' });
      required(s.apellidos, { message: 'Los apellidos son obligatorios.' });
      minLength(s.apellidos, 2, { message: 'Mínimo 2 caracteres.' });
      maxLength(s.apellidos, 75, { message: 'Máximo 75 caracteres.' });
      required(s.correo, { message: 'El correo es obligatorio.' });
      email(s.correo, { message: 'El correo no es válido.' });
      maxLength(s.correo, 254, { message: 'Máximo 254 caracteres.' });

      validate(s.contrasena, ({ value }) => {
        if (this.esEdicion) {
          return null;
        }
        const texto = value();
        if (!texto) {
          return { kind: 'required', message: 'La contraseña es obligatoria.' };
        }
        if (texto.length < 8 || texto.length > 64) {
          return { kind: 'longitud', message: 'Debe tener entre 8 y 64 caracteres.' };
        }
        return /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).+$/.test(texto)
          ? null
          : { kind: 'patron', message: 'Debe incluir mayúscula, minúscula y número.' };
      });

      validate(s.id_rol, ({ value }) => {
        if (this.esEdicion) {
          return null;
        }
        return ['2', '3'].includes(value()) ? null : { kind: 'required', message: 'Elige un rol.' };
      });
    },
    {
      submission: {
        action: async () => this.guardar(),
      },
    },
  );

  ngOnInit(): void {
    const usuario = this.data.data;
    if (usuario) {
      this.objUsuario.set({
        nombre: usuario.nombre,
        apellidos: usuario.apellidos,
        correo: usuario.correo,
        contrasena: '',
        id_rol: String(usuario.id_rol),
      });
    }
  }

  private guardar(): void {
    this.mensajeError.set('');
    this.enviando.set(true);

    const valores = this.objUsuario();
    const datos: UsuarioInput = {
      nombre: valores.nombre.trim(),
      apellidos: valores.apellidos.trim(),
      correo: valores.correo.trim(),
    };

    const usuario = this.data.data;
    if (!usuario) {
      datos.contrasena = valores.contrasena;
      datos.id_rol = Number(valores.id_rol);
    }

    const peticion = usuario
      ? this.srvUsuarios.actualizar(usuario.id_usuario, datos)
      : this.srvUsuarios.crear(datos);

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