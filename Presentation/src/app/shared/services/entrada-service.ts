import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';

import { environment } from '../../../environments/environment';
import { CompraInput, EntradaModel } from '../models/entrada-model';

interface RespuestaCompra {
    ok: boolean;
    data: EntradaModel[];
}

const _SERVIDOR = environment.servidor;

@Service()
export class EntradaService {
    http = inject(HttpClient);

    public comprar(datos: CompraInput) {
        return this.http.post<RespuestaCompra>(`${_SERVIDOR}/entradas`, datos);
    }
}