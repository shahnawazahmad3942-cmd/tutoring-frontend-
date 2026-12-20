// App shell header: brand, role-based nav, signed-in name, live credit balance (students) and log out.
import {
  ChangeDetectionStrategy,
  Component,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CreditService } from '../../../core/services/credit.service';

export interface NavLink {
  path: string;
  label: string;
  /** Match the URL exactly for the active state (use for index-like links). */
  exact?: boolean;
}

/*
 * NAV EXTENSION POINTS: add new top-level links to these arrays, in display order.
 * The Dashboard link is prepended automatically (see links()).
 */
export const STUDENT_NAV: NavLink[] = [
  { path: '/student/subjects', label: 'Subjects' },
  { path: '/student/slots', label: 'Find slots' },
  { path: '/student/bookings', label: 'My bookings' },
  { path: '/student/packages', label: 'Packages' },
  { path: '/student/credits', label: 'Credits' },
];
export const ADMIN_NAV: NavLink[] = [
  { path: '/admin/subjects', label: 'Subjects' },
  { path: '/admin/slots', label: 'Slots' },
  { path: '/admin/packages', label: 'Packages' },
  { path: '/admin/bookings', label: 'Bookings' },
  { path: '/admin/all-bookings', label: 'All bookings' },
  { path: '/admin/users', label: 'Users' },
];
export const GUEST_NAV: NavLink[] = [
  { path: '/', label: 'Home', exact: true },
  { path: '/login', label: 'Log in' },
  { path: '/register', label: 'Register' },
];
/** Entries of the Profile menu; add account-adjacent pages here. */
export const PROFILE_MENU: NavLink[] = [
  { path: '/profile', label: 'Profile', exact: true },
  { path: '/profile/password', label: 'Change password' },
];

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './app-header.html',
  styleUrl: './app-header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppHeader {
  protected readonly auth = inject(AuthService);
  protected readonly credits = inject(CreditService);
  private readonly router = inject(Router);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  protected readonly isStudent = computed(() => this.auth.session()?.role === 'STUDENT');
  protected readonly profileMenu = PROFILE_MENU;
  protected readonly links = computed<NavLink[]>(() => {
    const role = this.auth.session()?.role;
    if (role === 'ADMIN')
      return [{ path: '/admin', label: 'Dashboard', exact: true }, ...ADMIN_NAV];
    if (role === 'STUDENT') {
      return [{ path: '/student', label: 'Dashboard', exact: true }, ...STUDENT_NAV];
    }
    return GUEST_NAV;
  });

  /** Mobile nav panel open state (drives aria-expanded on the toggle). */
  protected readonly navOpen = signal(false);
  protected readonly menuOpen = signal(false);

  constructor() {
    // Keep the balance visible for students; clear it when anyone else is signed in.
    effect(() => {
      const student = this.isStudent();
      untracked(() => {
        if (student && this.isBrowser) this.credits.refreshBalance();
        else this.credits.clear();
      });
    });
  }

  protected toggleNav(): void {
    this.navOpen.update((v) => !v);
  }

  protected toggleMenu(): void {
    this.menuOpen.update((v) => !v);
  }

  /** Close both disclosures (after navigation or on Escape). */
  protected closeAll(): void {
    this.navOpen.set(false);
    this.menuOpen.set(false);
  }

  protected logout(): void {
    this.closeAll();
    this.auth.logout();
    this.credits.clear();
    void this.router.navigateByUrl('/login');
  }
}
