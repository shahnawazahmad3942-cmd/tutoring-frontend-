// Tests the Login page: validation, submit, loading and server-error states.
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Login } from './login';
import { environment } from '../../../core/config/environment';

describe('Login', () => {
  let http: HttpTestingController;

  function setup() {
    const fixture = TestBed.createComponent(Login);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    return { fixture, el };
  }
  function fill(el: HTMLElement, email: string, password: string) {
    const e = el.querySelector<HTMLInputElement>('#login-email')!;
    const p = el.querySelector<HTMLInputElement>('#login-password')!;
    e.value = email;
    e.dispatchEvent(new Event('input'));
    p.value = password;
    p.dispatchEvent(new Event('input'));
  }

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [Login],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  it('shows required messages and does not call the API when empty', async () => {
    const { fixture, el } = setup();
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.textContent).toContain('Email is required');
    expect(el.textContent).toContain('Password is required');
    http.expectNone(`${environment.apiBaseUrl}/api/auth/login`);
  });

  it('has a label for every input and a link to register', () => {
    const { el } = setup();
    expect(el.querySelector('label[for="login-email"]')).not.toBeNull();
    expect(el.querySelector('label[for="login-password"]')).not.toBeNull();
    expect(el.querySelector('a[href="/register"]')).not.toBeNull();
    expect(el.querySelector('a[href="/forgot-password"]')).not.toBeNull();
  });

  it('submits, disables the button while loading, then navigates on success', async () => {
    const { fixture, el } = setup();
    const nav = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    fill(el, 'a@b.co', 'secret');
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    expect(el.querySelector<HTMLButtonElement>('button[type=submit]')!.disabled).toBe(true);
    http
      .expectOne(`${environment.apiBaseUrl}/api/auth/login`)
      .flush({ token: 't', userId: 1, name: 'Ann', email: 'a@b.co', role: 'STUDENT' });
    fixture.detectChanges();
    expect(nav).toHaveBeenCalledWith('/');
    expect(el.querySelector<HTMLButtonElement>('button[type=submit]')!.disabled).toBe(false);
  });

  it('renders the server ErrorResponse message on failure', () => {
    const { fixture, el } = setup();
    fill(el, 'a@b.co', 'wrong');
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    http.expectOne(`${environment.apiBaseUrl}/api/auth/login`).flush(
      {
        timestamp: 'x',
        status: 401,
        error: 'Unauthorized',
        message: 'Invalid credentials',
        path: '/api/auth/login',
      },
      { status: 401, statusText: 'Unauthorized' },
    );
    fixture.detectChanges();
    expect(el.querySelector('[role=alert]')?.textContent).toContain('Invalid credentials');
  });
});
