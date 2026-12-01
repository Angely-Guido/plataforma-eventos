import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';

import { environment } from '../../../environments/environment';
import { ApiRespuesta, Ayudante, EventoOpcion, Pagina } from '../models/interfaces';

@Service()
export class AyudanteService {
    private readonly http = inject(HttpClient);
    private readonly url = environment.servidor;

    misEventos() {
        return this.http.get<ApiRespuesta<Pagina<EventoOpcion>>>(`${this.url}/mis-eventos?limite=100`);
    }

    disponibles() {
        return this.http.get<ApiRespuesta<Ayudante[]>>(`${this.url}/ayudantes`);
    }

    asignados(idEvento: number) {
        return this.http.get<ApiRespuesta<Ayudante[]>>(`${this.url}/eventos/${idEvento}/ayudantes`);
    }

    asignar(idEvento: number, idAyudante: number) {
        return this.http.post<ApiRespuesta<Ayudante>>(`${this.url}/eventos/${idEvento}/ayudantes`, {
            id_ayudante: idAyudante,
        });
    }

    quitar(idEvento: number, idAyudante: number) {
        return this.http.delete<ApiRespuesta<null>>(
            `${this.url}/eventos/${idEvento}/ayudantes/${idAyudante}`,
        );
    }
}