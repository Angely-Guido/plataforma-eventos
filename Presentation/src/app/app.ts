import { Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { FrmContrasena } from './components/forms/frm-contrasena/frm-contrasena';
import { Roles } from './shared/models/roles';
import { AuthService } from './shared/services/auth-service';

interface OpcionMenu {
  etiqueta: string;
  icono: string;
  ruta: string;
  roles: Roles[];
}

const OPCIONES: OpcionMenu[] = [
  {
    etiqueta: 'Inicio',
    icono: 'home',
    ruta: '/home',
    roles: [Roles.Administrador, Roles.Organizador, Roles.Ayudante, Roles.Cliente],
  },
  {
    etiqueta: 'Eventos',
    icono: 'event',
    ruta: '/catalogo',
    roles: [Roles.Administrador, Roles.Organizador, Roles.Ayudante, Roles.Cliente],
  },
  {
    etiqueta: 'Mis entradas',
    icono: 'confirmation_number',
    ruta: '/mis-entradas',
    roles: [Roles.Cliente],
  },
  {
    etiqueta: 'Mis eventos',
    icono: 'event_note',
    ruta: '/mis-eventos',
    roles: [Roles.Organizador, Roles.Ayudante],
  },
  { 
    etiqueta: 'Ayudantes', 
    icono: 'group', 
    ruta: '/ayudantes', 
    roles: [Roles.Organizador] 
  },
  {
    etiqueta: 'Dashboard',
    icono: 'dashboard',
    ruta: '/dashboard',
    roles: [Roles.Administrador, Roles.Organizador],
  },
  {
    etiqueta: 'Reportes',
    icono: 'bar_chart',
    ruta: '/reportes',
    roles: [Roles.Administrador, Roles.Organizador],
  },
  {
    etiqueta: 'Usuarios',
    icono: 'manage_accounts',
    ruta: '/usuarios',
    roles: [Roles.Administrador],
  },
  {
    etiqueta: 'Categorías',
    icono: 'category',
    ruta: '/categorias',
    roles: [Roles.Administrador],
  },
  {
    etiqueta: 'Lugares',
    icono: 'location_on',
    ruta: '/lugares',
    roles: [Roles.Administrador],
  },
  {
    etiqueta: 'Validar entradas',
    icono: 'qr_code_scanner',
    ruta: '/escanear',
    roles: [Roles.Organizador, Roles.Ayudante],
  },
];

@Component({
  imports: [
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatSidenavModule,
    MatToolbarModule,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
  ],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly srvAuth = inject(AuthService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly opciones = computed(() => {
    const usuario = this.srvAuth.usuario();
    return usuario ? OPCIONES.filter((opcion) => opcion.roles.includes(usuario.id_rol)) : [];
  });

  
  abrirCambioContrasena(): void {
    const dialogRef = this.dialog.open(FrmContrasena, { width: '100%', maxWidth: '28rem', disableClose: true });

    dialogRef.afterClosed().subscribe((ok: boolean | undefined) => {
      if (ok) {
        this.snackBar.open('Contraseña actualizada.', 'Cerrar', { duration: 4000 });
      }
    });
  }
}