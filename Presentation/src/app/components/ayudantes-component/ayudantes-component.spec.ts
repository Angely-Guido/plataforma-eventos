import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../environments/environment';
import { AyudantesComponent } from './ayudantes-component';

describe('AyudantesComponent', () => {
  const ana = { id_usuario: 4, nombre: 'Ana', apellidos: 'Brown', correo: 'ana@example.com' };
  const andres = { id_usuario: 5, nombre: 'Andrés', apellidos: 'Campos', correo: 'andres@example.com' };

  function crear() {
    TestBed.configureTestingModule({
      imports: [AyudantesComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const component = TestBed.createComponent(AyudantesComponent).componentInstance;
    const http = TestBed.inject(HttpTestingController);
    return { component, http };
  }

  it('should create', () => {
    expect(crear().component).toBeTruthy();
  });

  it('solo ofrece los ayudantes que no están asignados', () => {
    const { component, http } = crear();
    http.expectOne(`${environment.servidor}/ayudantes`).flush({ ok: true, data: [ana, andres] });

    component.elegirEvento(1);
    http.expectOne(`${environment.servidor}/eventos/1/ayudantes`).flush({ ok: true, data: [ana] });

    expect(component.sinAsignar()).toEqual([andres]);
  });
});