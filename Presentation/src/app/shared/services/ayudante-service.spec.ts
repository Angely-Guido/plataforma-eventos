import { TestBed } from '@angular/core/testing';
import { AyudanteService } from './ayudante-service';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

describe('AyudanteService', () => {
  let service: AyudanteService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AyudanteService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
