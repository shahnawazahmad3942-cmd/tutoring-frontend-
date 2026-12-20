// Root component: app-shell header (hidden on pages that bring their own chrome) plus the router outlet.
import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { AppHeader } from './shared/components/app-header/app-header';

// Home has its own hero nav; login/register are full-height centred cards.
const NO_SHELL = ['/', '/login', '/register'];

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, AppHeader],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly router = inject(Router);
  // Location.path() is correct at construction on both server and client, avoiding a hydration mismatch.
  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: inject(Location).path() || '/' },
  );
  protected readonly showShell = computed(() => !NO_SHELL.includes(this.url().split(/[?#]/)[0]));
}
