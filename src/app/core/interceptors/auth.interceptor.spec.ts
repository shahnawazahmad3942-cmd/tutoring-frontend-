// Verifies token attachment, same-origin scoping, 401 handling and ErrorResponse pass-through.
import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from '../services/auth.service';
import { environment } from '../config/environment';

describe('authInterceptor', () => {
  let http: HttpClient;
  let ctrl: HttpTestingController;
  let auth: AuthService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    ctrl = TestBed.inject(HttpTestingController);
    auth = TestBed.inject(AuthService);
    auth.login({ email: 'a@b.co', password: 'x' }).subscribe();
    ctrl
      .expectOne(`${environment.apiBaseUrl}/api/auth/login`)
      .flush({ token: 'tok', userId: 1, name: 'A', email: 'a@b.co', role: 'STUDENT' });
  });

  it('adds the bearer token to API calls only', () => {
    http.get(`${environment.apiBaseUrl}/api/subjects`).subscribe();
    expect(
      ctrl.expectOne(`${environment.apiBaseUrl}/api/subjects`).request.headers.get('Authorization'),
    ).toBe('Bearer tok');
    http.get('https://other.example.com/api/x').subscribe();
    expect(
      ctrl.expectOne('https://other.example.com/api/x').request.headers.has('Authorization'),
    ).toBe(false);
  });

  it('clears the session on 401 and keeps the ErrorResponse body', () => {
    const nav = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    let err: { error: { message: string } } | undefined;
    http.get(`${environment.apiBaseUrl}/api/bookings`).subscribe({ error: (e) => (err = e) });
    ctrl
      .expectOne(`${environment.apiBaseUrl}/api/bookings`)
      .flush({ message: 'Expired' }, { status: 401, statusText: 'Unauthorized' });
    expect(auth.isAuthenticated()).toBe(false);
    expect(nav).toHaveBeenCalled();
    expect(err?.error.message).toBe('Expired');
  });
});
