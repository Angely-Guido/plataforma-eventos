import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { App } from './app';
import { Roles } from './shared/models/roles';
import { AuthService } from './shared/services/auth-service';

describe('App', () => {
  function crear(idRol: Roles | null) {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            usuario: signal(idRol === null ? null : { id_rol: idRol, nombre: 'Ana', rol: 'Cliente' }),
          },
        },
      ],
    });
    return TestBed.createComponent(App).componentInstance;
  }

  it('sin sesión no muestra opciones', () => {
    expect(crear(null).opciones()).toEqual([]);
  });

  it('con sesión muestra las opciones de su rol', () => {
    expect(crear(Roles.Cliente).opciones().map((o) => o.ruta)).toContain('/home');
  });
});