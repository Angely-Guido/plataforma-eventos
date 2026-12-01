import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';

import { environment } from '../../../environments/environment';
import { AyudanteModel } from '../models/ayudante-model';
import { EventoModel } from '../models/evento-model';
import { ApiRespuesta, Pagina } from '../models/interfaces';
@Service()
export class AyudanteService {
    private readonly http = inject(HttpClient);
    private readonly url = environment.servidor;

    misEventos() {
        return this.http.get<ApiRespuesta<Pagina<EventoModel>>>(`${this.url}/mis-eventos?limite=100`);
    }

    disponibles() {
        return this.http.get<ApiRespuesta<AyudanteModel[]>>(`${this.url}/ayudantes`);
    }

    asignados(idEvento: number) {
        return this.http.get<ApiRespuesta<AyudanteModel[]>>(`${this.url}/eventos/${idEvento}/ayudantes`);
    }

    asignar(idEvento: number, idAyudante: number) {
        return this.http.post<ApiRespuesta<AyudanteModel>>(`${this.url}/eventos/${idEvento}/ayudantes`, {
            id_ayudante: idAyudante,
        });
    }

    quitar(idEvento: number, idAyudante: number) {
        return this.http.delete<ApiRespuesta<null>>(
            `${this.url}/eventos/${idEvento}/ayudantes/${idAyudante}`,
        );
    }
}