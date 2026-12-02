import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, validate } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTabsModule } from '@angular/material/tabs';

import { descargarCsv } from '../../shared/helpers/exportar-csv';
import {
    AsistenciaModel,
    IngresoEventoModel,
    PeriodoModel,
    VentaTipoModel,
} from '../../shared/models/reporte-model';
import { ReporteService } from '../../shared/services/reporte-service';

interface FiltroPeriodo {
    desde: string;
    hasta: string;
}

@Component({
    imports: [
        DatePipe,
        FormField,
        FormRoot,
        MatButtonModule,
        MatCardModule,
        MatFormFieldModule,
        MatIconModule,
        MatInputModule,
        MatTabsModule,
    ],
    selector: 'app-reportes-component',
    styleUrl: './reportes-component.css',
    templateUrl: './reportes-component.html',
})
export class ReportesComponent {
    private readonly srvReportes = inject(ReporteService);

    readonly periodo = signal<PeriodoModel[]>([]);
    readonly ingresos = signal<IngresoEventoModel[]>([]);
    readonly ventas = signal<VentaTipoModel[]>([]);
    readonly asistencia = signal<AsistenciaModel[]>([]);
    readonly cargando = signal(true);
    readonly mensajeError = signal('');

    readonly objFiltro = signal<FiltroPeriodo>({ desde: '', hasta: '' });
    readonly frmFiltro = form(
        this.objFiltro,
        (s) => {
            validate(s.hasta, ({ value, valueOf }) => {
                const desde = valueOf(s.desde);
                return value() && desde && value() < desde
                    ? { kind: 'rango', message: 'La fecha final no puede ser anterior a la inicial.' }
                    : undefined;
            });
        },
        {
            submission: {
                action: async () => this.cargarPeriodo(),
            },
        },
    );

    readonly filasPeriodo = computed(() => {
        const maximo = Math.max(1, ...this.periodo().map((p) => p.entradas));
        return this.periodo().map((p) => ({ ...p, ancho: (p.entradas * 100) / maximo }));
    });
    readonly filasIngresos = computed(() => {
        const maximo = Math.max(1, ...this.ingresos().map((i) => i.ingresos));
        return this.ingresos().map((i) => ({ ...i, ancho: (i.ingresos * 100) / maximo }));
    });
    readonly filasVentas = computed(() =>
        this.ventas().map((v) => ({ ...v, ancho: v.cupo === 0 ? 0 : Math.min(100, (v.vendidas * 100) / v.cupo) })),
    );
    readonly filasAsistencia = computed(() => this.asistencia().map((a) => ({ ...a, ancho: Math.min(100, a.tasa) })));

    constructor() {
        this.cargarPeriodo();
        this.srvReportes.ingresosPorEvento().subscribe({
            next: (respuesta) => this.ingresos.set(respuesta.data),
            error: (error: HttpErrorResponse) => this.mostrarError(error),
        });
        this.srvReportes.ventasPorTipo().subscribe({
            next: (respuesta) => this.ventas.set(respuesta.data),
            error: (error: HttpErrorResponse) => this.mostrarError(error),
        });
        this.srvReportes.asistencia().subscribe({
            next: (respuesta) => {
                this.asistencia.set(respuesta.data);
                this.cargando.set(false);
            },
            error: (error: HttpErrorResponse) => this.mostrarError(error),
        });
    }

    limpiarFiltro(): void {
        this.objFiltro.set({ desde: '', hasta: '' });
        this.cargarPeriodo();
    }

    dinero(valor: number): string {
        return valor === 0 ? '₡0' : '₡' + valor.toLocaleString('es-CR', { maximumFractionDigits: 0 });
    }

    exportarPeriodo(): void {
        descargarCsv(
            'entradas-por-periodo',
            ['Fecha', 'Entradas', 'Ingresos'],
            this.periodo().map((p) => [p.fecha, p.entradas, p.ingresos]),
        );
    }

    exportarIngresos(): void {
        descargarCsv(
            'ingresos-por-evento',
            ['Evento', 'Estado', 'Entradas', 'Ingresos'],
            this.ingresos().map((i) => [i.titulo, i.estado, i.entradas, i.ingresos]),
        );
    }

    exportarVentas(): void {
        descargarCsv(
            'ventas-por-tipo',
            ['Evento', 'Tipo de entrada', 'Cupo', 'Vendidas', 'Ingresos'],
            this.ventas().map((v) => [v.titulo, v.tipo, v.cupo, v.vendidas, v.ingresos]),
        );
    }

    exportarAsistencia(): void {
        descargarCsv(
            'asistencia',
            ['Evento', 'Inicio', 'Vendidas', 'Asistentes', 'Tasa (%)'],
            this.asistencia().map((a) => [a.titulo, a.fecha_inicio, a.vendidas, a.asistentes, a.tasa]),
        );
    }

    cargarPeriodo(): void {
        this.mensajeError.set('');
        const filtro = this.objFiltro();
        this.srvReportes.entradasPorPeriodo(filtro.desde, filtro.hasta).subscribe({
            next: (respuesta) => this.periodo.set(respuesta.data),
            error: (error: HttpErrorResponse) => this.mostrarError(error),
        });
    }

    private mostrarError(error: HttpErrorResponse): void {
        this.cargando.set(false);
        this.mensajeError.set(error.error?.error ?? 'No se pudo conectar con el servidor.');
    }
}