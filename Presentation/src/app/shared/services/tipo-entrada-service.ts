import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';

import { environment } from '../../../environments/environment';
import { TipoEntradaInput, TipoEntradaModel } from '../models/tipo-entrada-model';
interface RespuestaTipos {
    ok: boolean;
    data: TipoEntradaModel[];
}

const _SERVIDOR = environment.servidor;

@Service()
export class TipoEntradaService {
    http = inject(HttpClient);
    private readonly eventoId = signal<number | null>(null);

    readonly tipos = httpResource<RespuestaTipos>(() => {
        const id = this.eventoId();
        return id === null ? undefined : `${_SERVIDOR}/eventos/${id}/tipos-entrada`;
    });

    public buscarPorEvento(idEvento: number): void {
        this.eventoId.set(idEvento);
    }

    public guardar(datos: TipoEntradaInput, idEvento: number, idTipo?: number) {
        if (idTipo) {
            return this.http.put<{ ok: boolean; data: TipoEntradaModel }>(`${_SERVIDOR}/tipos-entrada/${idTipo}`, datos);
        }
        return this.http.post<{ ok: boolean; data: TipoEntradaModel }>(`${_SERVIDOR}/eventos/${idEvento}/tipos-entrada`, datos);
    }

    public eliminar(idTipo: number) {
        return this.http.delete<{ ok: boolean; data: null }>(`${_SERVIDOR}/tipos-entrada/${idTipo}`);
    }
}