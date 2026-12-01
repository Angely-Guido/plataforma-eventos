import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { UsuariosComponent } from './usuarios-component';

describe('UsuariosComponent', () => {
  function crear() {
    TestBed.configureTestingModule({
      imports: [UsuariosComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const component = TestBed.createComponent(UsuariosComponent).componentInstance;
    const http = TestBed.inject(HttpTestingController);
    return { component, http };
  }

  it('should create', () => {
    expect(crear().component).toBeTruthy();
  });

  it('pide la primera página y guarda los usuarios con su total', () => {
    const { component, http } = crear();
    const peticion = http.expectOne((req) => req.url.endsWith('/usuarios'));
    expect(peticion.request.params.get('pagina')).toBe('1');
    expect(peticion.request.params.get('limite')).toBe('10');

    peticion.flush({
      ok: true,
      data: {
        items: [
          { id_usuario: 1, nombre: 'Admin', apellidos: 'Uno', correo: 'admin@example.com', id_rol: 1, rol: 'Administrador', activo: true },
          { id_usuario: 10, nombre: 'Ines', apellidos: 'Paz', correo: 'inactivo@example.com', id_rol: 4, rol: 'Cliente', activo: false },
        ],
        total: 2,
        pagina: 1,
        limite: 10,
      },
    });

    expect(component.usuarios().length).toBe(2);
    expect(component.total()).toBe(2);
    expect(component.cargando()).toBe(false);
  });

  it('al cambiar de página vuelve a pedir esa página', () => {
    const { component, http } = crear();
    http.expectOne((req) => req.url.endsWith('/usuarios')).flush({
      ok: true,
      data: { items: [], total: 30, pagina: 1, limite: 10 },
    });

    component.cambiarPagina({ pageIndex: 2, pageSize: 5, length: 30 });

    const peticion = http.expectOne((req) => req.url.endsWith('/usuarios'));
    expect(peticion.request.params.get('pagina')).toBe('3');
    expect(peticion.request.params.get('limite')).toBe('5');
  });

  it('muestra el mensaje de error que manda el servidor', () => {
    const { component, http } = crear();
    http.expectOne((req) => req.url.endsWith('/usuarios')).flush(
      { ok: false, error: 'No tiene permiso para esta acción.' },
      { status: 403, statusText: 'Forbidden' },
    );

    expect(component.mensajeError()).toBe('No tiene permiso para esta acción.');
  });
});