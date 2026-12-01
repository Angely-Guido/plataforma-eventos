import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';

import { environment } from '../../../environments/environment';
import { ApiRespuesta } from '../models/interfaces';
import {
    AsistenciaModel,
    DashboardModel,
    IngresoEventoModel,
    PeriodoModel,
    VentaTipoModel,
} from '../models/reporte-model';

@Service()
export class ReporteService {
    private readonly http = inject(HttpClient);
    private readonly url = environment.servidor;

    dashboard() {
        return this.http.get<ApiRespuesta<DashboardModel>>(`${this.url}/dashboard`);
    }

    entradasPorPeriodo(desde: string, hasta: string) {
        let params = new HttpParams();
        if (desde) {
            params = params.set('desde', desde);
        }
        if (hasta) {
            params = params.set('hasta', hasta);
        }
        return this.http.get<ApiRespuesta<PeriodoModel[]>>(`${this.url}/reportes/entradas-por-periodo`, { params });
    }

    ingresosPorEvento() {
        return this.http.get<ApiRespuesta<IngresoEventoModel[]>>(`${this.url}/reportes/ingresos-por-evento`);
    }

    ventasPorTipo() {
        return this.http.get<ApiRespuesta<VentaTipoModel[]>>(`${this.url}/reportes/ventas-por-tipo`);
    }

    asistencia() {
        return this.http.get<ApiRespuesta<AsistenciaModel[]>>(`${this.url}/reportes/asistencia`);
    }
}