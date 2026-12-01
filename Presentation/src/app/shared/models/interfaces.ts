export interface ApiRespuesta<T> {
    ok: boolean;
    data: T;
}

export interface LoginForm {
    correo: string;
    contrasena: string;
}

export interface RegistroForm {
    nombre: string;
    apellidos: string;
    correo: string;
    contrasena: string;
}

export interface Usuario {
    id_usuario: number;
    nombre: string;
    apellidos: string;
    correo: string;
    id_rol: number;
    rol: string;
}

export interface Sesion {
    access_token: string;
    refresh_token: string;
    usuario: Usuario;
}

export interface TokenDatos {
    sub: string;
    nombre: string;
    id_rol: number;
    rol: string;
    exp: number;
}

export interface Pagina<T> {
    items: T[];
    total: number;
    pagina: number;
    limite: number;
}

export interface EventoOpcion {
    id_evento: number;
    titulo: string;
    fecha_inicio: string;
    estado: string;
}

export interface Ayudante {
    id_usuario: number;
    nombre: string;
    apellidos: string;
    correo: string;
}