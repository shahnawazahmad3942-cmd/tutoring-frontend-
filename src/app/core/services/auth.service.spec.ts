// Tests AuthService: endpoints, base URL from config, session storage and logout.
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService } from './auth.service';
import { environment } from '../config/environment';
import { AuthResponse } from '../models/auth.models';

const response: AuthResponse = {
  token: 't0k',
  userId: 1,
  name: 'Ann',
  email: 'a@b.co',
  role: 'STUDENT',
};

describe('AuthService', () => {
  let http: HttpTestingController;
  let service: AuthService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    service = TestBed.inject(AuthService);
  });

  afterEach(() => http.verify());

  it('posts login to the configured base URL and stores the session', () => {
    service.login({ email: 'a@b.co', password: 'secret' }).subscribe();
    const req = http.expectOne(`${environment.apiBaseUrl}/api/auth/login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ email: 'a@b.co', password: 'secret' });
    req.flush(response);
    expect(service.isAuthenticated()).toBe(true);
    expect(service.token()).toBe('t0k');
    expect(JSON.parse(localStorage.getItem('auth_session') ?? '{}').token).toBe('t0k');
  });

  it('posts register and stores the session', () => {
    service.register({ name: 'Ann', email: 'a@b.co', password: 'password1' }).subscribe();
    const req = http.expectOne(`${environment.apiBaseUrl}/api/auth/register`);
    expect(req.request.method).toBe('POST');
    req.flush(response, { status: 201, statusText: 'Created' });
    expect(service.session()?.name).toBe('Ann');
  });

  it('does not store a session when the request fails', () => {
    service.login({ email: 'a@b.co', password: 'x' }).subscribe({ error: () => undefined });
    http
      .expectOne(`${environment.apiBaseUrl}/api/auth/login`)
      .flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(service.isAuthenticated()).toBe(false);
    expect(localStorage.getItem('auth_session')).toBeNull();
  });

  it('logout clears the session and storage', () => {
    service.login({ email: 'a@b.co', password: 'secret' }).subscribe();
    http.expectOne(`${environment.apiBaseUrl}/api/auth/login`).flush(response);
    service.logout();
    expect(service.isAuthenticated()).toBe(false);
    expect(localStorage.getItem('auth_session')).toBeNull();
  });
});
