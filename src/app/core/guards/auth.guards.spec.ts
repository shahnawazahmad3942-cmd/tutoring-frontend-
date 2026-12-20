// Verifies authGuard and roleGuard redirects.
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { authGuard, roleGuard } from './auth.guards';
import { AuthService } from '../services/auth.service';
import { environment } from '../config/environment';

const state = { url: '/admin/slots' } as RouterStateSnapshot;
const route = {} as ActivatedRouteSnapshot;

describe('guards', () => {
  let auth: AuthService;
  let router: Router;
  let ctrl: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    auth = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
    ctrl = TestBed.inject(HttpTestingController);
  });

  function signIn(role: 'ADMIN' | 'STUDENT'): void {
    auth.login({ email: 'a@b.co', password: 'x' }).subscribe();
    ctrl
      .expectOne(`${environment.apiBaseUrl}/api/auth/login`)
      .flush({ token: 't', userId: 1, name: 'A', email: 'a@b.co', role });
  }
  const run = (g: ReturnType<typeof roleGuard>) =>
    TestBed.runInInjectionContext(() => g(route, state));

  it('sends anonymous users to /login with returnUrl', () => {
    const r = run(authGuard) as UrlTree;
    expect(router.serializeUrl(r)).toBe('/login?returnUrl=%2Fadmin%2Fslots');
  });

  it('allows a matching role and forbids others', () => {
    signIn('STUDENT');
    expect(run(authGuard)).toBe(true);
    expect(run(roleGuard('STUDENT'))).toBe(true);
    expect(router.serializeUrl(run(roleGuard('ADMIN')) as UrlTree)).toBe('/forbidden');
  });
});
