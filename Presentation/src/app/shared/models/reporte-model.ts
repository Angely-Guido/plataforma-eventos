export interface DashboardModel {
    total_eventos: number;
    eventos_activos: number;
    entradas_vendidas: number;
    ingresos: number;
    asistentes: number;
    tasa_asistencia: number;
}

export interface PeriodoModel {
    fecha: string;
    entradas: number;
    ingresos: number;
}

export interface IngresoEventoModel {
    id_evento: number;
    titulo: string;
    estado: string;
    entradas: number;
    ingresos: number;
}

export interface VentaTipoModel {
    id_evento: number;
    titulo: string;
    id_tipo_entrada: number;
    tipo: string;
    cupo: number;
    vendidas: number;
    ingresos: number;
}

export interface AsistenciaModel {
    id_evento: number;
    titulo: string;
    fecha_inicio: string;
    vendidas: number;
    asistentes: number;
    tasa: number;
}