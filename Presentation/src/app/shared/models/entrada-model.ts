export interface EntradaModel {
    id_entrada: number;
    codigo: string;
    estado: 'confirmada' | 'cancelada';
    precio_pagado: string;
    fecha_emision: string;
    fecha_checkin: string | null;
    id_tipo_entrada: number;
    tipo: string;
    id_evento: number;
    evento: string;
    fecha_inicio: string;
    fecha_fin: string;
    lugar: string;
}

export interface CompraInput {
    id_tipo_entrada: number;
    cantidad: number;
}