import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';

import { environment } from '../../../environments/environment';
import { CategoriaOpcion, EventoInput, EventoModel, LugarOpcion } from '../models/evento-model';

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

interface RespuestaEvento {
    ok: boolean;
    data: EventoModel;
}

interface RespuestaOpciones<T> {
    ok: boolean;
    data: { items: T[] };
}

const _SERVIDOR = environment.servidor;

@Service()
export class EventoService {
    http = inject(HttpClient);
    private readonly parametros = signal<ParametroEvento | null>(null);
    private readonly eventoId = signal<number | null>(null);
    private readonly parametrosMios = signal<ParametroEvento | null>(null);

    private readonly opcionesActivas = signal(false);

    // Listas para los select del formulario (hasta 100)
    readonly categorias = httpResource<RespuestaOpciones<CategoriaOpcion>>(() =>
        this.opcionesActivas() ? { url: `${_SERVIDOR}/categorias`, params: { limite: 100 } } : undefined,
    );

    readonly lugares = httpResource<RespuestaOpciones<LugarOpcion>>(() =>
        this.opcionesActivas() ? { url: `${_SERVIDOR}/lugares`, params: { limite: 100 } } : undefined,
    );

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

    readonly eventoPorId = httpResource<RespuestaEvento>(() => {
        const id = this.eventoId();
        return id === null ? undefined : `${_SERVIDOR}/eventos/${id}`;
    });

    readonly misEventos = httpResource<RespuestaEventos>(() => {
        const parametros = this.parametrosMios();
        if (parametros === null) {
            return undefined;
        }
        return {
            url: `${_SERVIDOR}/mis-eventos`,
            params: parametros,
        };
    });

    public buscarPorId(id: number): void {
        this.eventoId.set(id);
    }

        public buscarMisEventos(parametros: ParametroEvento): void {
        this.parametrosMios.set({ ...parametros });
    }

    public publicar(id: number) {
        return this.http.patch<RespuestaEvento>(`${_SERVIDOR}/eventos/${id}/publicar`, {});
    }

    public cancelar(id: number) {
        return this.http.patch<{ ok: boolean; data: EventoModel & { entradas_canceladas: number } }>(
            `${_SERVIDOR}/eventos/${id}/cancelar`, {});
    }

    public eliminar(id: number) {
        return this.http.delete<{ ok: boolean; data: null }>(`${_SERVIDOR}/eventos/${id}`);
    }

    public cargarOpciones(): void {
        this.opcionesActivas.set(true);
    }

    public guardar(datos: EventoInput, id?: number) {
        if (id) {
            return this.http.put<RespuestaEvento>(`${_SERVIDOR}/eventos/${id}`, datos);
        }
        return this.http.post<RespuestaEvento>(`${_SERVIDOR}/eventos`, datos);
    }

    public subirBanner(id: number, archivo: File) {
        const datos = new FormData();
        datos.append('banner', archivo);
        return this.http.post<RespuestaEvento>(`${_SERVIDOR}/eventos/${id}/banner`, datos);
    }

    public filtrar(parametros: ParametroEvento): void {
        this.parametros.set(parametros);
    }

    // El banner vive en Business/public la BD guarda "banners/<nombre>"
    public urlBanner(ruta: string | null): string | null {
        return ruta ? `${_SERVIDOR.replace(/\/api$/, '')}/${ruta}` : null;
    }
}