import { TestBed } from '@angular/core/testing';
import { TipoEntradaService } from './tipo-entrada-service';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

describe('TipoEntradaService', () => {
  let service: TipoEntradaService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(TipoEntradaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
