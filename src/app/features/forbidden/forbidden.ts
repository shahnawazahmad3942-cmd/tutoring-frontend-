// Shown when a signed-in user opens a route their role may not use.
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-forbidden',
  imports: [RouterLink],
  template: `
    <main class="page">
      <div class="state">
        <span class="state__icon" aria-hidden="true">⛔</span>
        <h1>Access denied</h1>
        <p class="state__text">Your account does not have permission to view that page.</p>
        <a routerLink="/" class="btn btn--primary">Go home</a>
      </div>
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Forbidden {}
