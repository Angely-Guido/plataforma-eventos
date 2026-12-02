import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { EscanearComponent } from './escanear-component';

describe('EscanearComponent', () => {
  function crear() {
    TestBed.configureTestingModule({
      imports: [EscanearComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const component = TestBed.createComponent(EscanearComponent).componentInstance;
    const http = TestBed.inject(HttpTestingController);
    return { component, http };
  }

  const codigo = 'a1b2c3d4e5f60718293a4b5c6d7e8f90';

  it('should create', () => {
    expect(crear().component).toBeTruthy();
  });

  it('manda el código y el evento elegido, y muestra la entrada válida', () => {
    const { component, http } = crear();
    component.elegirEvento('5');
    component.codigoManual.set(` ${codigo} `);

    component.validarManual();

    const peticion = http.expectOne((req) => req.method === 'POST' && req.url.endsWith('/entradas/validar'));
    expect(peticion.request.body).toEqual({ codigo, id_evento: 5 });
    peticion.flush({ ok: true, data: { id_entrada: 1, codigo, fecha_checkin: '2026-12-02 09:00:00' } });

    expect(component.resultado()?.ok).toBe(true);
    expect(component.codigoManual()).toBe('');
  });

  it('muestra el mensaje de error que manda el servidor', () => {
    const { component, http } = crear();
    component.elegirEvento('5');
    component.codigoManual.set(codigo);

    component.validarManual();

    http.expectOne((req) => req.method === 'POST' && req.url.endsWith('/entradas/validar')).flush(
      { ok: false, error: 'La entrada ya fue usada (2026-12-02 09:00:00).' },
      { status: 409, statusText: 'Conflict' },
    );

    expect(component.resultado()).toEqual({
      ok: false,
      mensaje: 'La entrada ya fue usada (2026-12-02 09:00:00).',
    });
  });

  it('no envía nada si no se ha elegido un evento', () => {
    const { component, http } = crear();
    component.codigoManual.set(codigo);

    component.validarManual();

    http.expectNone((req) => req.url.endsWith('/entradas/validar'));
    expect(component.resultado()).toBeNull();
  });
});