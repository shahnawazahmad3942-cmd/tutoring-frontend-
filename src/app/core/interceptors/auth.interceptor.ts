// Functional HTTP interceptor: adds the Bearer token to same-origin API calls; on 401 clears the session and goes to /login.
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../config/environment';
import { AuthService } from '../services/auth.service';

const API_PREFIX = `${environment.apiBaseUrl}/api/`;
const AUTH_PREFIX = `${environment.apiBaseUrl}/api/auth/`;

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Never leak the token to third-party origins.
  if (!req.url.startsWith(API_PREFIX)) return next(req);

  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.token();
  const outgoing = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(outgoing).pipe(
    catchError((err: unknown) => {
      // A 401 on /api/auth/* is a bad-credentials answer, not an expired session.
      const expired =
        err instanceof HttpErrorResponse &&
        err.status === 401 &&
        !req.url.startsWith(AUTH_PREFIX) &&
        auth.isAuthenticated();
      if (expired) {
        const returnUrl = router.url;
        auth.logout();
        void router.navigate(['/login'], {
          queryParams: returnUrl && returnUrl !== '/' ? { returnUrl } : {},
        });
      }
      // Re-throw the original error so callers can still parse the ErrorResponse body.
      return throwError(() => err);
    }),
  );
};
