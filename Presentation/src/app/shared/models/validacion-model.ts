export interface ValidacionInput {
    codigo: string;
    id_evento: number;
}

export interface EntradaValidada {
    id_entrada: number;
    codigo: string;
    fecha_checkin: string | null;
    tipo?: string;
    evento?: string;
}