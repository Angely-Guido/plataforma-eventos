import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { LugaresComponent } from './lugares-component';

describe('LugaresComponent', () => {
  function crear() {
    TestBed.configureTestingModule({
      imports: [LugaresComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const component = TestBed.createComponent(LugaresComponent).componentInstance;
    const http = TestBed.inject(HttpTestingController);
    return { component, http };
  }

  const lista = {
    ok: true,
    data: {
      items: [
        { id_lugar: 1, nombre: 'Teatro Nacional', direccion: 'Avenida 2, San José', capacidad: 800 },
        { id_lugar: 2, nombre: 'Estadio', direccion: 'La Sabana', capacidad: 35000 },
      ],
      total: 2,
      pagina: 1,
      limite: 10,
    },
  };

  it('should create', () => {
    expect(crear().component).toBeTruthy();
  });

  it('pide la primera página y guarda los lugares con su total', () => {
    const { component, http } = crear();
    const peticion = http.expectOne((req) => req.url.endsWith('/lugares'));
    expect(peticion.request.params.get('pagina')).toBe('1');
    expect(peticion.request.params.get('limite')).toBe('10');

    peticion.flush(lista);

    expect(component.lugares().length).toBe(2);
    expect(component.total()).toBe(2);
    expect(component.cargando()).toBe(false);
  });

  it('al eliminar un lugar con eventos muestra el error del servidor', () => {
    const { component, http } = crear();
    http.expectOne((req) => req.url.endsWith('/lugares')).flush(lista);

    component.pedirEliminar(component.lugares()[0]);
    component.confirmarEliminar();

    http.expectOne((req) => req.method === 'DELETE' && req.url.endsWith('/lugares/1')).flush(
      { ok: false, error: 'No se puede eliminar: el lugar tiene eventos.' },
      { status: 409, statusText: 'Conflict' },
    );
    http.expectOne((req) => req.method === 'GET' && req.url.endsWith('/lugares')).flush(lista);

    expect(component.mensajeError()).toBe('No se puede eliminar: el lugar tiene eventos.');
    expect(component.pendiente()).toBeNull();
  });
});