import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorIntl, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FrmContrasena } from '../forms/frm-contrasena/frm-contrasena';

import { PaginadorEs } from '../../shared/helpers/paginador-es';
import { UsuarioModel } from '../../shared/models/usuario-model';
import { AuthService } from '../../shared/services/auth-service';
import { UsuarioService } from '../../shared/services/usuario-service';
import { FrmUsuario } from '../forms/frm-usuario/frm-usuario';

@Component({
  imports: [MatButtonModule, MatIconModule, MatPaginatorModule, MatTooltipModule],
  providers: [{ provide: MatPaginatorIntl, useClass: PaginadorEs }],
  selector: 'app-usuarios-component',
  styleUrl: './usuarios-component.css',
  templateUrl: './usuarios-component.html',
})
export class UsuariosComponent {
  private readonly dialog = inject(MatDialog);
  private readonly srvAuth = inject(AuthService);
  private readonly srvUsuarios = inject(UsuarioService);

  readonly usuarios = signal<UsuarioModel[]>([]);
  readonly total = signal(0);
  readonly pagina = signal(1);
  readonly limite = signal(10);
  readonly cargando = signal(true);
  readonly pendiente = signal<UsuarioModel | null>(null);
  readonly procesando = signal(false);
  readonly mensaje = signal('');
  readonly mensajeError = signal('');

  constructor() {
    this.cargar();
  }

  esYo(usuario: UsuarioModel): boolean {
    return Number(this.srvAuth.usuario()?.sub) === usuario.id_usuario;
  }

  cambiarPagina(evento: PageEvent): void {
    this.pagina.set(evento.pageIndex + 1);
    this.limite.set(evento.pageSize);
    this.cargar();
  }

  abrirFormulario(usuario?: UsuarioModel): void {
    const dialogRef = this.dialog.open(FrmUsuario, {
      width: '100%',
      maxWidth: '28rem',
      data: {
        titulo: usuario ? 'Editar usuario' : 'Nuevo usuario',
        data: usuario,
      },
      disableClose: true,
    });

    dialogRef.afterClosed().subscribe((guardado: UsuarioModel | false | undefined) => {
      if (!guardado) {
        return;
      }
      this.mensajeError.set('');
      this.mensaje.set(
        usuario
          ? `Se guardaron los cambios de ${guardado.nombre} ${guardado.apellidos}.`
          : `Se creó la cuenta de ${guardado.nombre} ${guardado.apellidos}.`,
      );
      this.cargar();
    });
  }

  
  restablecer(usuario: UsuarioModel): void {
    const dialogRef = this.dialog.open(FrmContrasena, {
      width: '100%',
      maxWidth: '28rem',
      data: { idUsuario: usuario.id_usuario, nombre: `${usuario.nombre} ${usuario.apellidos}` },
      disableClose: true,
    });

    dialogRef.afterClosed().subscribe((ok: boolean | undefined) => {
      if (ok) {
        this.mensajeError.set('');
        this.mensaje.set(`Se restableció la contraseña de ${usuario.nombre} ${usuario.apellidos}. Su sesión se cerró.`);
      }
    });
  }

  alternar(usuario: UsuarioModel): void {
    this.mensaje.set('');
    this.mensajeError.set('');
    if (usuario.activo) {
      this.pendiente.set(usuario);
    } else {
      this.cambiarEstado(usuario, true);
    }
  }

  confirmarDesactivar(): void {
    const usuario = this.pendiente();
    if (usuario !== null) {
      this.cambiarEstado(usuario, false);
    }
  }

  private cambiarEstado(usuario: UsuarioModel, activo: boolean): void {
    this.procesando.set(true);
    this.srvUsuarios.cambiarEstado(usuario.id_usuario, activo).subscribe({
      next: () => {
        this.mensaje.set(
          `Se ${activo ? 'activó' : 'desactivó'} la cuenta de ${usuario.nombre} ${usuario.apellidos}.`,
        );
        this.terminar();
      },
      error: (error: HttpErrorResponse) => {
        this.mensajeError.set(error.error?.error ?? 'No se pudo cambiar el estado de la cuenta.');
        this.terminar();
      },
    });
  }

  private terminar(): void {
    this.procesando.set(false);
    this.pendiente.set(null);
    this.cargar();
  }

  private cargar(): void {
    this.cargando.set(true);
    this.srvUsuarios.listar(this.pagina(), this.limite()).subscribe({
      next: (respuesta) => {
        this.usuarios.set(respuesta.data.items);
        this.total.set(respuesta.data.total);
        this.cargando.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.mensajeError.set(error.error?.error ?? 'No se pudo conectar con el servidor.');
        this.cargando.set(false);
      },
    });
  }
}