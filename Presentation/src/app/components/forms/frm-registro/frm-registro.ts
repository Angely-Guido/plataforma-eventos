import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import {
  email,
  form,
  FormField,
  FormRoot,
  maxLength,
  minLength,
  pattern,
  required,
} from '@angular/forms/signals';
import { Router } from '@angular/router';
import { switchMap } from 'rxjs';

import { RegistroForm } from '../../../shared/models/interfaces';
import { AuthService } from '../../../shared/services/auth-service';

@Component({
  imports: [FormField, FormRoot],
  selector: 'app-frm-registro',
  styleUrl: './frm-registro.css',
  templateUrl: './frm-registro.html',
})
export class FrmRegistro {
  private readonly srvAuth = inject(AuthService);
  private readonly router = inject(Router);

  readonly mensajeError = signal('');
  readonly enviando = signal(false);
  readonly verContrasena = signal(false);

  readonly objRegistro = signal<RegistroForm>({
    nombre: '',
    apellidos: '',
    correo: '',
    contrasena: '',
  });

  readonly frmRegistro = form(
    this.objRegistro,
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
      required(s.contrasena, { message: 'La contraseña es obligatoria.' });
      minLength(s.contrasena, 8, { message: 'Mínimo 8 caracteres.' });
      maxLength(s.contrasena, 64, { message: 'Máximo 64 caracteres.' });
      pattern(s.contrasena, /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).+$/, {
        message: 'Debe incluir mayúscula, minúscula y número.',
      });
    },
    {
      submission: {
        action: async () => this.registrar(),
      },
    },
  );

  alternarContrasena(): void {
    this.verContrasena.update((visible) => !visible);
  }

  irALogin(): void {
    this.router.navigate(['/login']);
  }

  private registrar(): void {
    this.mensajeError.set('');
    this.enviando.set(true);

    const { correo, contrasena } = this.objRegistro();

    this.srvAuth
      .registrar(this.objRegistro())
      .pipe(switchMap(() => this.srvAuth.iniciarSesion({ correo, contrasena })))
      .subscribe({
        next: () => {
          this.router.navigate(['/home'], { replaceUrl: true });
          },
        error: (respuesta: HttpErrorResponse) => {
          this.enviando.set(false);
          const errores = Object.values(respuesta.error?.errores ?? {}).join(' ');
          this.mensajeError.set(
            errores || (respuesta.error?.error ?? 'No se pudo conectar con el servidor.'),
          );
        },
      });
  }
}