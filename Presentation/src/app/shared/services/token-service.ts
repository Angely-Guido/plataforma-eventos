import { Service } from '@angular/core';
import { JwtHelperService } from '@auth0/angular-jwt';
import { TokenDatos } from '../models/interfaces';

@Service()
export class TokenService {
    private readonly CLAVE_ACCESS = 'eventos_access';
    private readonly CLAVE_REFRESH = 'eventos_refresh';
    private readonly jwt = new JwtHelperService();

    get accessToken(): string | null {
        return localStorage.getItem(this.CLAVE_ACCESS);
    }

    get refreshToken(): string | null {
        return localStorage.getItem(this.CLAVE_REFRESH);
    }

    guardar(accessToken: string, refreshToken: string): void {
        localStorage.setItem(this.CLAVE_ACCESS, accessToken);
        localStorage.setItem(this.CLAVE_REFRESH, refreshToken);
    }

    borrar(): void {
        localStorage.removeItem(this.CLAVE_ACCESS);
        localStorage.removeItem(this.CLAVE_REFRESH);
    }

    datos(): TokenDatos | null {
        const token = this.accessToken;
        if (!token) {
            return null;
        }
        try {
            return this.jwt.decodeToken<TokenDatos>(token);
        } catch {
            return null;
        }
    }

    accessVigente(): boolean {
        const datos = this.datos();
        return datos !== null && datos.exp * 1000 > Date.now();
    }
}