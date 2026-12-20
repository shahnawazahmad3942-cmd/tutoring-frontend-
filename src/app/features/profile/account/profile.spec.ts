// Tests the Profile page shows the stored session, the inert edit panel, and logs out.
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Profile } from './profile';
import { AuthService } from '../../../core/services/auth.service';

describe('Profile', () => {
  beforeEach(() => {
    localStorage.setItem(
      'auth_session',
      JSON.stringify({ token: 't', userId: 1, name: 'Ann', email: 'ann@b.co', role: 'STUDENT' }),
    );
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
  });
  afterEach(() => localStorage.clear());

  it('shows name, email, role and the pending edit panel', async () => {
    const f = TestBed.createComponent(Profile);
    await f.whenStable();
    const t = f.nativeElement.textContent;
    expect(t).toContain('Ann');
    expect(t).toContain('ann@b.co');
    expect(t).toContain('STUDENT');
    expect(f.nativeElement.querySelector('app-pending-backend')).not.toBeNull();
  });

  it('logs out and goes to login', async () => {
    const nav = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const f = TestBed.createComponent(Profile);
    await f.whenStable();
    const btns = [...f.nativeElement.querySelectorAll('button')] as HTMLButtonElement[];
    btns.find((b) => b.textContent?.includes('Log out'))!.click();
    expect(TestBed.inject(AuthService).isAuthenticated()).toBe(false);
    expect(nav).toHaveBeenCalledWith('/login');
  });
});
