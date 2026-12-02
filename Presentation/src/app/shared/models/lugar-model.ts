export interface LugarModel {
    id_lugar: number;
    nombre: string;
    direccion: string;
    capacidad: number;
}

export interface LugarInput {
    nombre: string;
    direccion: string;
    capacidad: number;
}