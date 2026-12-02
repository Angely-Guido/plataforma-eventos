import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';

import { Roles } from '../../models/roles';
import { AuthService } from '../../services/auth-service';

export const authGuard: CanActivateFn = (route) => {
  const srvAuth = inject(AuthService);
  const router = inject(Router);
  const login = router.createUrlTree(['/login']);

  const revisarRol = () => {
    const usuario = srvAuth.usuario();
    if (!usuario) {
      return login;
    }

    const roles = route.data['roles'] as Roles[] | undefined;
    return !roles || roles.includes(usuario.id_rol) ? true : router.createUrlTree(['/error403']);
  };

  if (srvAuth.estaAutenticado()) {
    return revisarRol();
  }

  if (!srvAuth.puedeRenovar()) {
    return login;
  }

  return srvAuth.renovarSesion().pipe(
    map(() => revisarRol()),
    catchError(() => of(login)),
  );
};


export const invitadoGuard: CanActivateFn = () => {
  const srvAuth = inject(AuthService);
  const router = inject(Router);

  return srvAuth.estaAutenticado() ? router.createUrlTree(['/home']) : true;
};