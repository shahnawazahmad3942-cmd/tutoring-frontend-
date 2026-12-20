// Route guards. UX only: the server (Spring Security) is the real authority on every request.
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { Role } from '../models/auth.models';

/** Signed-in users only; others go to /login with a returnUrl. */
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.isAuthenticated()
    ? true
    : router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};

/** Signed-in AND holding one of the allowed roles; wrong role goes to /forbidden. */
export function roleGuard(...allowed: Role[]): CanActivateFn {
  return (route, state) => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const session = auth.session();
    if (!session) {
      return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
    }
    return allowed.includes(session.role) ? true : router.createUrlTree(['/forbidden']);
  };
}
