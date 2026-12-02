import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { AuthService } from '../../services/auth-service';
import { refreshInterceptor } from './refresh-interceptor';

describe('refreshInterceptor', () => {
  const url = `${environment.servidor}/usuarios`;
  let renovaciones = 0;
  let http: HttpClient;
  let servidor: HttpTestingController;

  beforeEach(() => {
    renovaciones = 0;
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([refreshInterceptor])),
        provideHttpClientTesting(),
        {
          provide: AuthService,
          useValue: {
            puedeRenovar: () => true,
            renovarSesion: () => {
              renovaciones++;
              return of(null);
            },
          },
        },
      ],
    });
    http = TestBed.inject(HttpClient);
    servidor = TestBed.inject(HttpTestingController);
  });

  it('con un 401 renueva la sesión y repite la petición', () => {
    let respuesta: unknown;
    http.get(url).subscribe((r) => (respuesta = r));

    servidor.expectOne(url).flush(null, { status: 401, statusText: 'Unauthorized' });
    servidor.expectOne(url).flush({ ok: true });

    expect(renovaciones).toBe(1);
    expect(respuesta).toEqual({ ok: true });
  });

  it('con otro error no renueva', () => {
    let estado = 0;
    http.get(url).subscribe({ error: (e) => (estado = e.status) });

    servidor.expectOne(url).flush(null, { status: 403, statusText: 'Forbidden' });

    expect(renovaciones).toBe(0);
    expect(estado).toBe(403);
  });
});