import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard = (
  rolesPermitidos: Array<'admin' | 'analista' | 'viewer'>
): CanActivateFn => {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const rol = auth.rol();
    if (rol && rolesPermitidos.includes(rol)) return true;
    router.navigateByUrl('/dashboard');
    return false;
  };
};