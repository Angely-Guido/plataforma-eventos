import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';

import { environment } from '../../../environments/environment';
import { ApiRespuesta, Pagina } from '../models/interfaces';
import { LugarInput, LugarModel } from '../models/lugar-model';

@Service()
export class LugarService {
    private readonly http = inject(HttpClient);
    private readonly url = `${environment.servidor}/lugares`;

    listar(pagina: number, limite: number) {
        const params = new HttpParams().set('pagina', pagina).set('limite', limite);
        return this.http.get<ApiRespuesta<Pagina<LugarModel>>>(this.url, { params });
    }

    crear(datos: LugarInput) {
        return this.http.post<ApiRespuesta<LugarModel>>(this.url, datos);
    }

    actualizar(idLugar: number, datos: LugarInput) {
        return this.http.put<ApiRespuesta<LugarModel>>(`${this.url}/${idLugar}`, datos);
    }

    eliminar(idLugar: number) {
        return this.http.delete<ApiRespuesta<unknown>>(`${this.url}/${idLugar}`);
    }
}