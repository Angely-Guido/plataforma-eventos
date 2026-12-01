import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';

import { environment } from '../../../environments/environment';
import { EventoModel } from '../models/evento-model';

type ParametroEvento = Record<string, string | number | boolean>;

interface RespuestaEventos {
    ok: boolean;
    data: {
        items: EventoModel[];
        total: number;
        pagina: number;
        limite: number;
    };
}

const _SERVIDOR = environment.servidor;

@Service()
export class EventoService {
    http = inject(HttpClient);
    private readonly parametros = signal<ParametroEvento | null>(null);

    readonly eventos = httpResource<RespuestaEventos>(() => {
        const parametros = this.parametros();
        if (parametros === null) {
            return undefined;
        }
        return {
            url: `${_SERVIDOR}/eventos`,
            params: parametros,
        };
    });

    public filtrar(parametros: ParametroEvento): void {
        this.parametros.set(parametros);
    }

    // El banner vive en Business/public la BD guarda "banners/<nombre>"
    public urlBanner(ruta: string | null): string | null {
        return ruta ? `${_SERVIDOR.replace(/\/api$/, '')}/${ruta}` : null;
    }
}