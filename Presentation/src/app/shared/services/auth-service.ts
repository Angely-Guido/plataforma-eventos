import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, finalize, Observable, shareReplay, tap, throwError } from 'rxjs';
import { inject, Service, signal } from '@angular/core';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { ApiRespuesta, LoginForm, RegistroForm, Sesion, TokenDatos, Usuario } from '../models/interfaces';
import { TokenService } from './token-service';

@Service()
export class AuthService {
    private readonly http = inject(HttpClient);
    private readonly router = inject(Router);
    private readonly srvTokens = inject(TokenService);
    private readonly url = `${environment.servidor}/auth`;
    private renovacion: Observable<ApiRespuesta<Sesion>> | null = null;

    readonly usuario = signal<TokenDatos | null>(this.srvTokens.datos());

    registrar(datos: RegistroForm) {
        return this.http.post<ApiRespuesta<Usuario>>(`${this.url}/register`, datos);
    }

    iniciarSesion(datos: LoginForm) {
        return this.http
            .post<ApiRespuesta<Sesion>>(`${this.url}/login`, datos)
            .pipe(tap((respuesta) => this.guardarSesion(respuesta.data)));
    }

    renovarSesion(): Observable<ApiRespuesta<Sesion>> {
        this.renovacion ??= this.http
            .post<ApiRespuesta<Sesion>>(`${this.url}/refresh`, {
                refresh_token: this.srvTokens.refreshToken,
            })
            .pipe(
                tap((respuesta) => this.guardarSesion(respuesta.data)),
                catchError((error: HttpErrorResponse) => {
                    if (error.status === 401) {
                        this.cerrarSesion();
                    }
                    return throwError(() => error);
                }),
                finalize(() => (this.renovacion = null)),
                shareReplay(1),
            );
        return this.renovacion;
    }

    puedeRenovar(): boolean {
        return this.srvTokens.refreshToken !== null;
    }

    cerrarSesion(): void {
        if (this.estaAutenticado()) {
            this.http.post(`${this.url}/logout`, {}).subscribe({ error: () => { } });
        }
        this.srvTokens.borrar();
        this.usuario.set(null);
        this.router.navigate(['/login']);
    }

    estaAutenticado(): boolean {
        return this.srvTokens.accessVigente();
    }

    private guardarSesion(sesion: Sesion): void {
        this.srvTokens.guardar(sesion.access_token, sesion.refresh_token);
        this.usuario.set(this.srvTokens.datos());
    }
}