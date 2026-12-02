import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { TokenService } from '../../services/token-service';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
    const token = inject(TokenService).accessToken;

    if (!token || !req.url.startsWith(environment.servidor)) {
        return next(req);
    }

    return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};