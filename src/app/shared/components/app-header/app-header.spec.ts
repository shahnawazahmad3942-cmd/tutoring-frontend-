// Verifies role-based nav and the student credit balance in the header.
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { AppHeader } from './app-header';
import { AuthService } from '../../../core/services/auth.service';
import { environment } from '../../../core/config/environment';

describe('AppHeader', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
  });

  it('shows guest links when signed out', async () => {
    const f = TestBed.createComponent(AppHeader);
    await f.whenStable();
    expect(f.nativeElement.textContent).toContain('Log in');
    expect(f.nativeElement.textContent).not.toContain('Credits');
  });

  it('shows student nav and credit balance', async () => {
    const ctrl = TestBed.inject(HttpTestingController);
    TestBed.inject(AuthService).login({ email: 'a@b.co', password: 'x' }).subscribe();
    ctrl
      .expectOne(`${environment.apiBaseUrl}/api/auth/login`)
      .flush({ token: 't', userId: 1, name: 'Ann', email: 'a@b.co', role: 'STUDENT' });
    const f = TestBed.createComponent(AppHeader);
    f.detectChanges();
    await f.whenStable();
    ctrl
      .expectOne(`${environment.apiBaseUrl}/api/credits/balance`)
      .flush({ userId: 1, balance: 7 });
    f.detectChanges();
    const text = f.nativeElement.textContent;
    expect(text).toContain('My bookings');
    expect(text).toContain('7');
    expect(text).toContain('Ann');
  });
});

describe('AppHeader navigation', () => {
  beforeEach(() => {
    localStorage.setItem(
      'auth_session',
      JSON.stringify({ token: 't', userId: 1, name: 'Ann', email: 'a@b.co', role: 'ADMIN' }),
    );
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
  });
  afterEach(() => localStorage.clear());

  it('shows Dashboard link and a profile menu for admins', async () => {
    const f = TestBed.createComponent(AppHeader);
    await f.whenStable();
    const el = f.nativeElement as HTMLElement;
    expect(el.querySelector('a[href="/admin"]')?.textContent).toContain('Dashboard');
    expect(el.querySelector('a[href="/profile"]')).not.toBeNull();
    expect(el.querySelector('a[href="/profile/password"]')).not.toBeNull();
    expect(el.textContent).toContain('Log out');
  });

  it('toggle and profile button keep aria-expanded in sync', async () => {
    const f = TestBed.createComponent(AppHeader);
    await f.whenStable();
    const el = f.nativeElement as HTMLElement;
    const toggle = el.querySelector<HTMLButtonElement>('.app-header__toggle')!;
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    toggle.click();
    f.detectChanges();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    const menuBtn = el.querySelector<HTMLButtonElement>('.app-header__menu-btn')!;
    menuBtn.click();
    f.detectChanges();
    expect(menuBtn.getAttribute('aria-expanded')).toBe('true');
    el.querySelector('header')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    f.detectChanges();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(menuBtn.getAttribute('aria-expanded')).toBe('false');
  });
});
