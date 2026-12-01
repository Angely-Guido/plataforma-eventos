import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { Roles } from '../../models/roles';
import { AuthService } from '../../services/auth-service';

export const authGuard: CanActivateFn = (route) => {
  const srvAuth = inject(AuthService);
  const router = inject(Router);
  const usuario = srvAuth.usuario();

  if (!usuario || !srvAuth.estaAutenticado()) {
    return router.createUrlTree(['/login']);
  }

  const roles = route.data['roles'] as Roles[] | undefined;
  if (roles && !roles.includes(usuario.id_rol)) {
    return router.createUrlTree(['/error403']);
  }

  return true;
};