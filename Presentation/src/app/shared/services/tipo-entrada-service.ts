import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';

import { environment } from '../../../environments/environment';
import { TipoEntradaModel } from '../models/tipo-entrada-model';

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
}