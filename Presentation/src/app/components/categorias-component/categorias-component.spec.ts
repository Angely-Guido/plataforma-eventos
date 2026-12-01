import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { CategoriasComponent } from './categorias-component';

describe('CategoriasComponent', () => {
  function crear() {
    TestBed.configureTestingModule({
      imports: [CategoriasComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const component = TestBed.createComponent(CategoriasComponent).componentInstance;
    const http = TestBed.inject(HttpTestingController);
    return { component, http };
  }

  const lista = {
    ok: true,
    data: {
      items: [
        { id_categoria: 1, nombre: 'Música', descripcion: null },
        { id_categoria: 2, nombre: 'Teatro', descripcion: 'Obras en vivo' },
      ],
      total: 2,
      pagina: 1,
      limite: 10,
    },
  };

  it('should create', () => {
    expect(crear().component).toBeTruthy();
  });

  it('pide la primera página y guarda las categorías con su total', () => {
    const { component, http } = crear();
    const peticion = http.expectOne((req) => req.url.endsWith('/categorias'));
    expect(peticion.request.params.get('pagina')).toBe('1');
    expect(peticion.request.params.get('limite')).toBe('10');

    peticion.flush(lista);

    expect(component.categorias().length).toBe(2);
    expect(component.total()).toBe(2);
    expect(component.cargando()).toBe(false);
  });

  it('al eliminar una categoría con eventos muestra el error del servidor', () => {
    const { component, http } = crear();
    http.expectOne((req) => req.url.endsWith('/categorias')).flush(lista);

    component.pedirEliminar(component.categorias()[0]);
    component.confirmarEliminar();

    http.expectOne((req) => req.method === 'DELETE' && req.url.endsWith('/categorias/1')).flush(
      { ok: false, error: 'No se puede eliminar: la categoría tiene eventos.' },
      { status: 409, statusText: 'Conflict' },
    );
    http.expectOne((req) => req.method === 'GET' && req.url.endsWith('/categorias')).flush(lista);

    expect(component.mensajeError()).toBe('No se puede eliminar: la categoría tiene eventos.');
    expect(component.pendiente()).toBeNull();
  });
});