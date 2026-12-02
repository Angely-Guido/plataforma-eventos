import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, RouterStateSnapshot } from '@angular/router';

import { Roles } from '../../models/roles';
import { AuthService } from '../../services/auth-service';
import { authGuard, invitadoGuard  } from './auth-guard';

describe('authGuard', () => {
  function ejecutar(idRol: Roles | null, permitidos: Roles[]) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            usuario: signal(idRol === null ? null : { id_rol: idRol }),
            estaAutenticado: () => idRol !== null,
            puedeRenovar: () => false,
          },
        },
      ],
    });
    const ruta = { data: { roles: permitidos } } as unknown as ActivatedRouteSnapshot;
    return TestBed.runInInjectionContext(() => authGuard(ruta, {} as RouterStateSnapshot));
  }

  it('sin sesión envía al login', () => {
    expect(String(ejecutar(null, [Roles.Administrador]))).toBe('/login');
  });

  it('con un rol no permitido envía a la página 403', () => {
    expect(String(ejecutar(Roles.Cliente, [Roles.Administrador]))).toBe('/error403');
  });

  it('con un rol permitido deja pasar', () => {
    expect(ejecutar(Roles.Administrador, [Roles.Administrador])).toBe(true);
  });

  
describe('invitadoGuard', () => {
  function ejecutar(conSesion: boolean) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { estaAutenticado: () => conSesion } },
      ],
    });
    return TestBed.runInInjectionContext(() =>
      invitadoGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot));
  }

  it('con sesión envía al inicio', () => {
    expect(String(ejecutar(true))).toBe('/home');
  });

  it('sin sesión deja ver el login', () => {
    expect(ejecutar(false)).toBe(true);
  });
});
});