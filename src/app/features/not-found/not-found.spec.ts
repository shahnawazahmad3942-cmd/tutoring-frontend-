// Tests the 404 page links for signed-out and signed-in users.
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { NotFound } from './not-found';

describe('NotFound', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
  });

  it('links home only when signed out', async () => {
    const f = TestBed.createComponent(NotFound);
    await f.whenStable();
    const el = f.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Page not found');
    expect(el.querySelector('a[href="/"]')).not.toBeNull();
    expect(el.querySelector('a[href="/student"]')).toBeNull();
  });

  it('links to the admin dashboard for admins', async () => {
    localStorage.setItem(
      'auth_session',
      JSON.stringify({ token: 't', userId: 1, name: 'A', email: 'a@b.co', role: 'ADMIN' }),
    );
    const f = TestBed.createComponent(NotFound);
    await f.whenStable();
    expect(f.nativeElement.querySelector('a[href="/admin"]')).not.toBeNull();
  });
});
