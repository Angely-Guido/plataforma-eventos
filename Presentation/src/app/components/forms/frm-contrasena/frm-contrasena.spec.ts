import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { FrmContrasena } from './frm-contrasena';

describe('FrmContrasena', () => {
    function crear(data: { idUsuario?: number; nombre?: string } | null) {
        TestBed.configureTestingModule({
        imports: [FrmContrasena],
        providers: [
            provideHttpClient(),
            provideHttpClientTesting(),
            { provide: MAT_DIALOG_DATA, useValue: data },
            { provide: MatDialogRef, useValue: { close: () => {} } },
        ],
        });
        const fixture = TestBed.createComponent(FrmContrasena);
        fixture.detectChanges();
        return fixture.componentInstance;
    }

    it('sin datos es el cambio de la propia contraseña', () => {
        expect(crear(null).esRestablecer).toBe(false);
    });

    it('con un usuario es el restablecimiento del admin', () => {
        expect(crear({ idUsuario: 5, nombre: 'Ana Rojas' }).esRestablecer).toBe(true);
    });

    it('rechaza una confirmación distinta', () => {
        const componente = crear(null);
        componente.objContrasena.set({ actual: '1234', nueva: 'Nueva2026', confirmacion: 'Otra2026' });
        expect(componente.frmContrasena.confirmacion().invalid()).toBe(true);
    });
});