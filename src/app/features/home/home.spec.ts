// Tests the Home page: sections, CTAs for guests and signed-in state.
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Home } from './home';
import { AuthService } from '../../core/services/auth.service';

describe('Home', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
  });

  it('renders hero, feature cards, credit steps and guest CTAs', async () => {
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent).toContain('credits');
    expect(el.querySelectorAll('.grid .card').length).toBe(6);
    const hrefs = Array.from(el.querySelectorAll('a')).map((a) => a.getAttribute('href'));
    expect(hrefs).toContain('/login');
    expect(hrefs).toContain('/register');
  });

  it('shows a log out button instead of CTAs when signed in', async () => {
    localStorage.setItem(
      'auth_session',
      JSON.stringify({ token: 't', userId: 1, name: 'Ann', email: 'a@b.co', role: 'STUDENT' }),
    );
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Hi, Ann');
    expect(el.querySelector('a[href="/register"]')).toBeNull();
    el.querySelector<HTMLButtonElement>('button')?.click();
    await fixture.whenStable();
    expect(TestBed.inject(AuthService).isAuthenticated()).toBe(false);
  });
});
