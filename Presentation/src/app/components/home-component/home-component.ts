import { Component, computed, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

import { Roles } from '../../shared/models/roles';
import { AuthService } from '../../shared/services/auth-service';

const TARJETAS = [
  { etiqueta: 'Eventos', icono: 'event', ruta: '/catalogo', descripcion: 'Explore el catálogo publicado', roles: [Roles.Cliente] },
  { etiqueta: 'Mis entradas', icono: 'confirmation_number', ruta: '/mis-entradas', descripcion: 'Sus QR, descargas y cancelaciones', roles: [Roles.Cliente] },
  { etiqueta: 'Mis eventos', icono: 'event_note', ruta: '/mis-eventos', descripcion: 'Eventos propios o asignados', roles: [Roles.Organizador, Roles.Ayudante] },
  { etiqueta: 'Dashboard', icono: 'dashboard', ruta: '/dashboard', descripcion: 'Indicadores de un vistazo', roles: [Roles.Administrador, Roles.Organizador] },
  { etiqueta: 'Reportes', icono: 'bar_chart', ruta: '/reportes', descripcion: 'Reportes con exportación a CSV', roles: [Roles.Administrador] },
  { etiqueta: 'Usuarios', icono: 'manage_accounts', ruta: '/usuarios', descripcion: 'Organizadores y ayudantes', roles: [Roles.Administrador] },
  { etiqueta: 'Validar entradas', icono: 'qr_code_scanner', ruta: '/escanear', descripcion: 'Escanee el QR en el ingreso', roles: [Roles.Organizador, Roles.Ayudante] },
];

@Component({
  imports: [MatIconModule, RouterLink],
  selector: 'app-home-component',
  styleUrl: './home-component.css',
  templateUrl: './home-component.html',
})
export class HomeComponent {
  protected readonly srvAuth = inject(AuthService);

  readonly tarjetas = computed(() => {
    const usuario = this.srvAuth.usuario();
    return usuario ? TARJETAS.filter((tarjeta) => tarjeta.roles.includes(usuario.id_rol)) : [];
  });
}