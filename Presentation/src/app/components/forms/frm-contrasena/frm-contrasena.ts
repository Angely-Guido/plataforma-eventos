import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, required, validate } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { UsuarioService } from '../../../shared/services/usuario-service';

interface ContrasenaForm {
    actual: string;
    nueva: string;
    confirmacion: string;
    }

    const PATRON = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).+$/;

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
    selector: 'app-frm-contrasena',
    templateUrl: './frm-contrasena.html',
    })
    export class FrmContrasena {
    private readonly dialogRef = inject(MatDialogRef<FrmContrasena>);
    private readonly srvUsuarios = inject(UsuarioService);
    private readonly data = inject(MAT_DIALOG_DATA) as { idUsuario?: number; nombre?: string } | null;

    readonly esRestablecer = this.data?.idUsuario !== undefined;
    readonly titulo = this.esRestablecer ? `Restablecer contraseña de ${this.data?.nombre}` : 'Cambiar contraseña';

    readonly enviando = signal(false);
    readonly mensajeError = signal('');

    readonly objContrasena = signal<ContrasenaForm>({ actual: '', nueva: '', confirmacion: '' });

    readonly frmContrasena = form(
        this.objContrasena,
        (s) => {
        validate(s.actual, ({ value }) =>
            this.esRestablecer || value() ? null : { kind: 'required', message: 'La contraseña actual es obligatoria.' },
        );
        required(s.nueva, { message: 'La nueva contraseña es obligatoria.' });
        validate(s.nueva, ({ value }) => {
            const texto = value();
            if (texto.length < 8 || texto.length > 64) {
            return { kind: 'longitud', message: 'Debe tener entre 8 y 64 caracteres.' };
            }
            return PATRON.test(texto) ? null : { kind: 'patron', message: 'Debe incluir mayúscula, minúscula y número.' };
        });
        validate(s.confirmacion, ({ value, valueOf }) =>
            value() === valueOf(s.nueva) ? null : { kind: 'coincide', message: 'No coincide con la nueva contraseña.' },
        );
        },
        {
        submission: {
            action: async () => this.guardar(),
        },
        },
    );

    private guardar(): void {
        this.mensajeError.set('');
        this.enviando.set(true);

        const valores = this.objContrasena();
        const peticion = this.esRestablecer
        ? this.srvUsuarios.restablecerContrasena(this.data!.idUsuario!, valores.nueva)
        : this.srvUsuarios.cambiarContrasena(valores.actual, valores.nueva, valores.confirmacion);

        peticion.subscribe({
        next: () => this.dialogRef.close(true),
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