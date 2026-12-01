import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { environment } from '../../../environments/environment';
import { CompraInput, EntradaModel } from '../models/entrada-model';

interface RespuestaCompra {
    ok: boolean;
    data: EntradaModel[];
}

interface RespuestaEntradas {
    ok: boolean;
    data: EntradaModel[];
}

interface RespuestaEntrada {
    ok: boolean;
    data: EntradaModel;
}

const _SERVIDOR = environment.servidor;

@Service()
export class EntradaService {
    http = inject(HttpClient);
        private readonly activo = signal(false);

    // Solo consulta cuando una pantalla lo pide (no al comprar ni con otros roles)
    readonly misEntradas = httpResource<RespuestaEntradas>(() =>
        this.activo() ? `${_SERVIDOR}/entradas/mias` : undefined,
    );

    public buscarMias(): void {
        if (this.activo()) {
            this.misEntradas.reload();
        } else {
            this.activo.set(true);
        }
    }

    public comprar(datos: CompraInput) {
        return this.http.post<RespuestaCompra>(`${_SERVIDOR}/entradas`, datos);
    }

    public cancelar(idEntrada: number) {
        return this.http.patch<RespuestaEntrada>(`${_SERVIDOR}/entradas/${idEntrada}/cancelar`, {});
    }
}