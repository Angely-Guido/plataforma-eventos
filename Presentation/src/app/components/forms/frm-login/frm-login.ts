import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { email, form, FormField, FormRoot, required } from '@angular/forms/signals';

import { Router } from '@angular/router';

import { LoginForm } from '../../../shared/models/interfaces';
import { AuthService } from '../../../shared/services/auth-service';

@Component({
  imports: [FormField, FormRoot],
  selector: 'app-frm-login',
  styleUrl: './frm-login.css',
  templateUrl: './frm-login.html',
})
export class FrmLogin {
  private readonly srvAuth = inject(AuthService);
  private readonly router = inject(Router);

  readonly mensajeError = signal('');
  readonly enviando = signal(false);
  readonly verContrasena = signal(false);

  readonly objLogin = signal<LoginForm>({
    correo: '',
    contrasena: '',
  });

  readonly frmLogin = form(
    this.objLogin,
    (s) => {
      required(s.correo, { message: 'El correo es obligatorio.' });
      email(s.correo, { message: 'El correo no es válido.' });
      required(s.contrasena, { message: 'La contraseña es obligatoria.' });
    },
    {
      submission: {
        action: async () => this.iniciarSesion(),
      },
    },
  );

  alternarContrasena(): void {
    this.verContrasena.update((visible) => !visible);
  }

  irARegistro(): void {
    this.router.navigate(['/registro']);
  }

  private iniciarSesion(): void {
    this.mensajeError.set('');
    this.enviando.set(true);

    this.srvAuth.iniciarSesion(this.objLogin()).subscribe({
      next: () => {
        this.router.navigate(['/home'], { replaceUrl: true });
          },
      error: (respuesta: HttpErrorResponse) => {
        this.enviando.set(false);
        this.mensajeError.set(respuesta.error?.error ?? 'No se pudo conectar con el servidor.');
      },
    });
  }
}