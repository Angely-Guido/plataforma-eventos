import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { UsuarioModel } from '../../../shared/models/usuario-model';
import { FrmUsuario } from './frm-usuario';

describe('FrmUsuario', () => {
  function crear(data: { titulo: string; data?: UsuarioModel }) {
    TestBed.configureTestingModule({
      imports: [FrmUsuario],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: MAT_DIALOG_DATA, useValue: data },
        { provide: MatDialogRef, useValue: { close: () => {} } },
      ],
    });
    const fixture = TestBed.createComponent(FrmUsuario);
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  const completo = { nombre: 'Ana', apellidos: 'Rojas', correo: 'ana@example.com', contrasena: 'Clave1234', id_rol: '3' };

  it('should create', () => {
    expect(crear({ titulo: 'Nuevo usuario' })).toBeTruthy();
  });

  it('al crear acepta unos datos completos y válidos', () => {
    const component = crear({ titulo: 'Nuevo usuario' });
    component.objUsuario.set(completo);

    expect(component.frmUsuario().invalid()).toBe(false);
  });

  it('al crear rechaza una contraseña sin mayúscula y un rol sin elegir', () => {
    const component = crear({ titulo: 'Nuevo usuario' });
    component.objUsuario.set({ ...completo, contrasena: 'clave1234', id_rol: '' });

    expect(component.frmUsuario.contrasena().invalid()).toBe(true);
    expect(component.frmUsuario.id_rol().invalid()).toBe(true);
  });

  it('al editar no pide contraseña ni rol', () => {
    const component = crear({
      titulo: 'Editar usuario',
      data: { id_usuario: 4, nombre: 'Ana', apellidos: 'Rojas', correo: 'ayudante1@example.com', id_rol: 3, rol: 'Ayudante', activo: true },
    });

    expect(component.objUsuario().correo).toBe('ayudante1@example.com');
    expect(component.frmUsuario().invalid()).toBe(false);
  });
});