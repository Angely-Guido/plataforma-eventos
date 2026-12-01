import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { environment } from '../../../environments/environment';
import { DashboardComponent } from './dashboard-component';

describe('DashboardComponent', () => {
    function crear() {
        TestBed.configureTestingModule({
            imports: [DashboardComponent],
            providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
        });
        const component = TestBed.createComponent(DashboardComponent).componentInstance;
        const http = TestBed.inject(HttpTestingController);
        return { component, http };
    }

    it('should create', () => {
        expect(crear().component).toBeTruthy();
    });

    it('arma los seis indicadores con los datos del servidor', () => {
        const { component, http } = crear();
        http.expectOne(`${environment.servidor}/dashboard`).flush({
            ok: true,
            data: {
                total_eventos: 4,
                eventos_activos: 2,
                entradas_vendidas: 18,
                ingresos: 137000,
                asistentes: 8,
                tasa_asistencia: 61.5,
            },
        });

        expect(component.indicadores().length).toBe(6);
        expect(component.indicadores()[5].valor).toBe('61.5 %');
        expect(component.cargando()).toBe(false);
    });
});