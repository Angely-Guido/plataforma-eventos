import { Usuario } from './interfaces';

export interface UsuarioModel extends Usuario {
    activo: boolean;
}

export interface UsuarioInput {
    nombre: string;
    apellidos: string;
    correo: string;
    contrasena?: string;
    id_rol?: number;
}