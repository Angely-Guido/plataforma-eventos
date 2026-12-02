export interface CategoriaModel {
    id_categoria: number;
    nombre: string;
    descripcion: string | null;
}

export interface CategoriaInput {
    nombre: string;
    descripcion: string;
}