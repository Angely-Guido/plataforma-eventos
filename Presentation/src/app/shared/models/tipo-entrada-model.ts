export interface TipoEntradaModel {
    id_tipo_entrada: number;
    id_evento: number;
    nombre: string;
    precio: string;
    cupo: number;
    vendidas: number;
    disponibles: number;
}