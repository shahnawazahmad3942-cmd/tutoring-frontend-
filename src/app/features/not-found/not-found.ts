// 404 page: clear message with links back to home and the signed-in user's dashboard.
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <main class="page">
      <div class="state">
        <span class="state__icon" aria-hidden="true">?</span>
        <h1>Page not found</h1>
        <p class="state__text">
          The page you are looking for does not exist or has moved. Check the address, or head back.
        </p>
        <div class="page-header__actions">
          <a routerLink="/" class="btn btn--primary">Go home</a>
          @if (dashboard(); as d) {
            <a [routerLink]="d" class="btn btn--ghost">Go to my dashboard</a>
          }
        </div>
      </div>
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFound {
  private readonly auth = inject(AuthService);
  protected readonly dashboard = computed(() => {
    const role = this.auth.session()?.role;
    return role === 'ADMIN' ? '/admin' : role === 'STUDENT' ? '/student' : null;
  });
}
