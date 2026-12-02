import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

import { DashboardModel } from '../../shared/models/reporte-model';
import { ReporteService } from '../../shared/services/reporte-service';

interface Indicador {
    etiqueta: string;
    icono: string;
    valor: string;
}

@Component({
    imports: [MatButtonModule, MatCardModule, MatIconModule, RouterLink],
    selector: 'app-dashboard-component',
    styleUrl: './dashboard-component.css',
    templateUrl: './dashboard-component.html',
})
export class DashboardComponent {
    private readonly srvReportes = inject(ReporteService);

    readonly indicadores = signal<Indicador[]>([]);
    readonly cargando = signal(true);
    readonly mensajeError = signal('');

    constructor() {
        this.srvReportes.dashboard().subscribe({
            next: (respuesta) => {
                this.indicadores.set(this.armar(respuesta.data));
                this.cargando.set(false);
            },
            error: (error: HttpErrorResponse) => {
                this.mensajeError.set(error.error?.error ?? 'No se pudo conectar con el servidor.');
                this.cargando.set(false);
            },
        });
    }

    private armar(datos: DashboardModel): Indicador[] {
        return [
            { etiqueta: 'Eventos', icono: 'event', valor: String(datos.total_eventos) },
            { etiqueta: 'Eventos activos', icono: 'event_available', valor: String(datos.eventos_activos) },
            { etiqueta: 'Entradas vendidas', icono: 'confirmation_number', valor: String(datos.entradas_vendidas) },
            {
                etiqueta: 'Ingresos',
                icono: 'payments',
                valor: '₡' + datos.ingresos.toLocaleString('es-CR', { maximumFractionDigits: 0 }),
            },
            { etiqueta: 'Asistentes', icono: 'how_to_reg', valor: String(datos.asistentes) },
            { etiqueta: 'Tasa de asistencia', icono: 'percent', valor: datos.tasa_asistencia + ' %' },
        ];
    }
}