import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';

import { environment } from '../../../environments/environment';
import { ApiRespuesta, Pagina } from '../models/interfaces';
import { UsuarioInput, UsuarioModel } from '../models/usuario-model';

@Service()
export class UsuarioService {
    private readonly http = inject(HttpClient);
    private readonly url = `${environment.servidor}/usuarios`;

    listar(pagina: number, limite: number) {
        const params = new HttpParams().set('pagina', pagina).set('limite', limite);
        return this.http.get<ApiRespuesta<Pagina<UsuarioModel>>>(this.url, { params });
    }

    crear(datos: UsuarioInput) {
        return this.http.post<ApiRespuesta<UsuarioModel>>(this.url, datos);
    }

    actualizar(idUsuario: number, datos: UsuarioInput) {
        return this.http.put<ApiRespuesta<UsuarioModel>>(`${this.url}/${idUsuario}`, datos);
    }

    cambiarEstado(idUsuario: number, activo: boolean) {
        return this.http.patch<ApiRespuesta<UsuarioModel>>(`${this.url}/${idUsuario}/estado`, { activo });
    }

    
    cambiarContrasena(actual: string, nueva: string, confirmacion: string) {
        return this.http.patch<ApiRespuesta<null>>(`${this.url}/contrasena`, { actual, nueva, confirmacion });
    }

    restablecerContrasena(idUsuario: number, nueva: string) {
        return this.http.patch<ApiRespuesta<null>>(`${this.url}/${idUsuario}/contrasena`, { nueva });
    }
}