import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSelectModule } from '@angular/material/select';
import { AyudanteModel } from '../../shared/models/ayudante-model';
import { EventoModel } from '../../shared/models/evento-model';
import { AyudanteService } from '../../shared/services/ayudante-service';

@Component({
  imports: [
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatListModule,
    MatSelectModule,
  ],
  selector: 'app-ayudantes-component',
  styleUrl: './ayudantes-component.css',
  templateUrl: './ayudantes-component.html',
})
export class AyudantesComponent {
  private readonly srvAyudantes = inject(AyudanteService);

  readonly eventos = signal<EventoModel[]>([]);
  readonly disponibles = signal<AyudanteModel[]>([]);
  readonly asignados = signal<AyudanteModel[]>([]);
  readonly idEvento = signal<number | null>(null);
  readonly idAyudante = signal<number | null>(null);
  readonly cargando = signal(false);
  readonly mensajeError = signal('');

  readonly sinAsignar = computed(() =>
    this.disponibles().filter(
      (ayudante) => !this.asignados().some((otro) => otro.id_usuario === ayudante.id_usuario),
    ),
  );

  constructor() {
    this.srvAyudantes.misEventos().subscribe({
      next: (respuesta) => this.eventos.set(respuesta.data.items),
      error: (error: HttpErrorResponse) => this.mostrarError(error),
    });
    this.srvAyudantes.disponibles().subscribe({
      next: (respuesta) => this.disponibles.set(respuesta.data),
      error: (error: HttpErrorResponse) => this.mostrarError(error),
    });
  }

  elegirEvento(idEvento: number): void {
    this.idEvento.set(idEvento);
    this.idAyudante.set(null);
    this.asignados.set([]);
    this.mensajeError.set('');
    this.cargarAsignados(idEvento);
  }

  asignar(): void {
    const idEvento = this.idEvento();
    const idAyudante = this.idAyudante();
    if (idEvento === null || idAyudante === null) {
      return;
    }

    this.mensajeError.set('');
    this.cargando.set(true);
    this.srvAyudantes.asignar(idEvento, idAyudante).subscribe({
      next: () => {
        this.idAyudante.set(null);
        this.cargarAsignados(idEvento);
      },
      error: (error: HttpErrorResponse) => this.mostrarError(error),
    });
  }

  quitar(idAyudante: number): void {
    const idEvento = this.idEvento();
    if (idEvento === null) {
      return;
    }

    this.mensajeError.set('');
    this.cargando.set(true);
    this.srvAyudantes.quitar(idEvento, idAyudante).subscribe({
      next: () => this.cargarAsignados(idEvento),
      error: (error: HttpErrorResponse) => this.mostrarError(error),
    });
  }

  private cargarAsignados(idEvento: number): void {
    this.cargando.set(true);
    this.srvAyudantes.asignados(idEvento).subscribe({
      next: (respuesta) => {
        if (this.idEvento() === idEvento) {
          this.asignados.set(respuesta.data);
          this.cargando.set(false);
        }
      },
      error: (error: HttpErrorResponse) => this.mostrarError(error),
    });
  }

  private mostrarError(error: HttpErrorResponse): void {
    this.cargando.set(false);
    this.mensajeError.set(error.error?.error ?? 'No se pudo conectar con el servidor.');
  }
}