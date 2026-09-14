import { inject } from '@angular/core';
import { CanActivateFn, ActivatedRouteSnapshot, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { Role } from '../models/user.model';

export const roleGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const allowedRoles: Role[] = route.data['roles'] ?? [];
  if (allowedRoles.length === 0 || auth.hasRole(...allowedRoles)) {
    return true;
  }
  return router.createUrlTree(['/forbidden']);
};
