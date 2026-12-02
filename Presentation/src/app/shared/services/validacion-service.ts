import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';

import { environment } from '../../../environments/environment';
import { ApiRespuesta } from '../models/interfaces';
import { EntradaValidada, ValidacionInput } from '../models/validacion-model';

@Service()
export class ValidacionService {
    private readonly http = inject(HttpClient);
    private readonly url = `${environment.servidor}/entradas/validar`;

    validar(datos: ValidacionInput) {
        return this.http.post<ApiRespuesta<EntradaValidada>>(this.url, datos);
    }
}