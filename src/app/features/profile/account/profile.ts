// Profile page: shows the signed-in user from the stored session; editing is inert until the backend supports it.
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CreditService } from '../../../core/services/credit.service';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { PendingBackend } from '../../../shared/components/pending-backend/pending-backend';

@Component({
  selector: 'app-profile',
  imports: [RouterLink, PageHeader, PendingBackend],
  template: `
    <main class="page">
      <app-page-header title="My profile" subtitle="Your account details." />
      @if (auth.session(); as s) {
        <section class="panel" aria-labelledby="acct-title">
          <h2 id="acct-title">Account</h2>
          <dl class="detail">
            <div class="detail__item">
              <dt>Name</dt>
              <dd>{{ s.name }}</dd>
            </div>
            <div class="detail__item">
              <dt>Email</dt>
              <dd>{{ s.email }}</dd>
            </div>
            <div class="detail__item">
              <dt>Role</dt>
              <dd>
                <span class="badge badge--info">{{ s.role }}</span>
              </dd>
            </div>
          </dl>
        </section>

        <section class="panel" aria-labelledby="edit-title">
          <h2 id="edit-title">Edit profile</h2>
          <app-pending-backend
            message="Changing your name or email is not possible yet."
            endpoint="PUT /api/auth/profile (proposed; no update-profile endpoint or /me exists)"
          />
        </section>

        <section class="panel" aria-labelledby="sec-title">
          <h2 id="sec-title">Security</h2>
          <div class="actions">
            <a routerLink="/profile/password" class="btn btn--ghost">Change password</a>
            <button type="button" class="btn btn--ghost" (click)="logout()">Log out</button>
          </div>
        </section>
      }
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Profile {
  protected readonly auth = inject(AuthService);
  private readonly credits = inject(CreditService);
  private readonly router = inject(Router);

  protected logout(): void {
    this.auth.logout();
    this.credits.clear();
    void this.router.navigateByUrl('/login');
  }
}
