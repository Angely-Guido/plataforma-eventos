export interface EventoModel {
    id_evento: number;
    titulo: string;
    descripcion: string | null;
    fecha_inicio: string;
    fecha_fin: string;
    estado: 'borrador' | 'publicado' | 'cancelado';
    id_categoria: number;
    categoria: string;
    id_lugar: number;
    lugar: string;
    capacidad: number;
    id_organizador: number;
    imagen_banner: string | null;
    finalizado: boolean;
}