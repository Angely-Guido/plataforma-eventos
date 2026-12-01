import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, effect, inject, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

import { EventoModel } from '../../shared/models/evento-model';
import { EventoService } from '../../shared/services/evento-service';

@Component({
  imports: [DatePipe, MatButtonModule, MatCardModule, MatIconModule, RouterLink],
  selector: 'app-catalogo-component',
  styleUrl: './catalogo-component.css',
  templateUrl: './catalogo-component.html',
})
export class CatalogoComponent implements OnInit {
  protected readonly srvEventos = inject(EventoService);

  readonly limite = 12;
  readonly eventos = signal<EventoModel[]>([]);
  readonly total = signal(0);
  readonly pagina = signal(1);
  readonly totalPaginas = computed(() => Math.max(1, Math.ceil(this.total() / this.limite)));
  readonly mensajeError = computed(() => {
    const error = this.srvEventos.eventos.error() as HttpErrorResponse | undefined;
    return error ? (error.error?.error ?? 'No se pudieron cargar los eventos.') : '';
  });

  constructor() {
    effect(() => {
      if (this.srvEventos.eventos.hasValue()) {
        const respuesta = this.srvEventos.eventos.value();
        this.eventos.set(respuesta.data.items);
        this.total.set(respuesta.data.total);
      }
    });
  }

  ngOnInit(): void {
    this.cargar(1);
  }

  cargar(pagina: number): void {
    this.pagina.set(pagina);
    this.srvEventos.filtrar({ pagina: pagina, limite: this.limite, estado: 'publicado' });
  }
}