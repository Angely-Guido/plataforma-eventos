import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { AuthService } from '../../services/auth-service';

export const refreshInterceptor: HttpInterceptorFn = (req, next) => {
  const srvAuth = inject(AuthService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const esApi = req.url.startsWith(environment.servidor);
      const esAuth = req.url.startsWith(`${environment.servidor}/auth/`);

      if (error.status !== 401 || !esApi || esAuth || !srvAuth.puedeRenovar()) {
        return throwError(() => error);
      }

      return srvAuth.renovarSesion().pipe(switchMap(() => next(req)));
    }),
  );
};