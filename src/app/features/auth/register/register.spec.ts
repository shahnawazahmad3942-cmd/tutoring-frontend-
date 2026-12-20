// Tests the Register page: DTO constraints, per-field errors, loading and server errors.
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Register } from './register';
import { environment } from '../../../core/config/environment';

describe('Register', () => {
  let http: HttpTestingController;
  const url = `${environment.apiBaseUrl}/api/auth/register`;

  function setup() {
    const fixture = TestBed.createComponent(Register);
    fixture.detectChanges();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }
  function type(el: HTMLElement, id: string, value: string) {
    const i = el.querySelector<HTMLInputElement>(`#${id}`)!;
    i.value = value;
    i.dispatchEvent(new Event('input'));
  }
  function fill(el: HTMLElement, name: string, email: string, password: string) {
    type(el, 'reg-name', name);
    type(el, 'reg-email', email);
    type(el, 'reg-password', password);
  }

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [Register],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  it('shows required messages for all fields on empty submit', () => {
    const { fixture, el } = setup();
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    expect(el.textContent).toContain('Name is required');
    expect(el.textContent).toContain('Email is required');
    expect(el.textContent).toContain('Password is required');
    http.expectNone(url);
  });

  it('rejects invalid email and a short password', () => {
    const { fixture, el } = setup();
    fill(el, 'Ann', 'not-an-email', 'short');
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    expect(el.textContent).toContain('Email must be valid');
    expect(el.textContent).toContain('Password must be between 8 and 72 characters');
    http.expectNone(url);
  });

  it('rejects a password over 72 characters', () => {
    const { fixture, el } = setup();
    fill(el, 'Ann', 'a@b.co', 'x'.repeat(73));
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    expect(el.textContent).toContain('Password must be between 8 and 72 characters');
  });

  it('submits RegisterRequest, shows loading, then navigates', () => {
    const { fixture, el } = setup();
    const nav = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    fill(el, 'Ann', 'a@b.co', 'password1');
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    expect(el.querySelector<HTMLButtonElement>('button[type=submit]')!.disabled).toBe(true);
    const req = http.expectOne(url);
    expect(req.request.body).toEqual({ name: 'Ann', email: 'a@b.co', password: 'password1' });
    req.flush(
      { token: 't', userId: 1, name: 'Ann', email: 'a@b.co', role: 'STUDENT' },
      { status: 201, statusText: 'Created' },
    );
    expect(nav).toHaveBeenCalledWith('/');
  });

  it('renders server message and server field errors', () => {
    const { fixture, el } = setup();
    fill(el, 'Ann', 'a@b.co', 'password1');
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    http.expectOne(url).flush(
      {
        timestamp: 'x',
        status: 400,
        error: 'Bad Request',
        message: 'Validation Failed',
        path: '/api/auth/register',
        fieldErrors: { email: 'Email must be valid' },
      },
      { status: 400, statusText: 'Bad Request' },
    );
    fixture.detectChanges();
    expect(el.querySelector('[role=alert]')?.textContent).toContain('Validation Failed');
    expect(el.querySelector('#reg-email-err')?.textContent).toContain('Email must be valid');
  });

  it('shows the duplicate-email message from a 409', () => {
    const { fixture, el } = setup();
    fill(el, 'Ann', 'a@b.co', 'password1');
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    http.expectOne(url).flush(
      {
        timestamp: 'x',
        status: 409,
        error: 'Conflict',
        message: 'Email Id already registered',
        path: '/api/auth/register',
      },
      { status: 409, statusText: 'Conflict' },
    );
    fixture.detectChanges();
    expect(el.querySelector('[role=alert]')?.textContent).toContain('Email Id already registered');
  });
});
