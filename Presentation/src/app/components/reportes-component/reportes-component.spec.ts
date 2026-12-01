import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../environments/environment';
import { ReportesComponent } from './reportes-component';

describe('ReportesComponent', () => {
    function crear() {
        TestBed.configureTestingModule({
            imports: [ReportesComponent],
            providers: [provideHttpClient(), provideHttpClientTesting()],
        });
        const component = TestBed.createComponent(ReportesComponent).componentInstance;
        const http = TestBed.inject(HttpTestingController);
        return { component, http };
    }

    it('should create', () => {
        expect(crear().component).toBeTruthy();
    });

    it('la barra más larga es la del valor más alto', () => {
        const { component, http } = crear();
        http.expectOne(`${environment.servidor}/reportes/entradas-por-periodo`).flush({
            ok: true,
            data: [
                { fecha: '2026-11-01', entradas: 2, ingresos: 10000 },
                { fecha: '2026-11-02', entradas: 4, ingresos: 20000 },
            ],
        });

        expect(component.filasPeriodo().map((fila) => fila.ancho)).toEqual([50, 100]);
    });

    it('envía las fechas elegidas al servidor', () => {
        const { component, http } = crear();
        http.expectOne(`${environment.servidor}/reportes/entradas-por-periodo`).flush({ ok: true, data: [] });

        component.objFiltro.set({ desde: '2026-11-01', hasta: '2026-11-30' });
        component.cargarPeriodo();

        const peticion = http.expectOne((req) => req.url.endsWith('/reportes/entradas-por-periodo'));
        expect(peticion.request.params.get('desde')).toBe('2026-11-01');
        expect(peticion.request.params.get('hasta')).toBe('2026-11-30');
    });

    it('rechaza una fecha final anterior a la inicial', () => {
        const { component } = crear();
        component.objFiltro.set({ desde: '2026-12-01', hasta: '2026-11-01' });

        expect(component.frmFiltro.hasta().invalid()).toBe(true);
    });
});