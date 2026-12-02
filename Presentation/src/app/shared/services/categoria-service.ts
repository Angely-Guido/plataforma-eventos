import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';

import { environment } from '../../../environments/environment';
import { CategoriaInput, CategoriaModel } from '../models/categoria-model';
import { ApiRespuesta, Pagina } from '../models/interfaces';

@Service()
export class CategoriaService {
    private readonly http = inject(HttpClient);
    private readonly url = `${environment.servidor}/categorias`;

    listar(pagina: number, limite: number) {
        const params = new HttpParams().set('pagina', pagina).set('limite', limite);
        return this.http.get<ApiRespuesta<Pagina<CategoriaModel>>>(this.url, { params });
    }

    crear(datos: CategoriaInput) {
        return this.http.post<ApiRespuesta<CategoriaModel>>(this.url, datos);
    }

    actualizar(idCategoria: number, datos: CategoriaInput) {
        return this.http.put<ApiRespuesta<CategoriaModel>>(`${this.url}/${idCategoria}`, datos);
    }

    eliminar(idCategoria: number) {
        return this.http.delete<ApiRespuesta<unknown>>(`${this.url}/${idCategoria}`);
    }
}