// Forgot-password page: validated email form; submit is inert because no reset endpoint or mailer exists.
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { REGISTER_LIMITS } from '../../../core/models/auth.models';
import { PendingBackend } from '../../../shared/components/pending-backend/pending-backend';

@Component({
  selector: 'app-forgot-password',
  imports: [ReactiveFormsModule, RouterLink, PendingBackend],
  template: `
    <main class="auth-page auth-page--inline">
      <section class="auth-card" aria-labelledby="fp-title">
        <div>
          <h1 id="fp-title">Forgot password</h1>
          <p class="auth-card__sub">Enter your email and we will help you reset your password.</p>
        </div>

        <app-pending-backend
          message="Password reset is not possible yet. No email will be sent."
          endpoint="POST /api/auth/forgot-password (proposed; not in any controller)"
        />

        <form class="auth-form" (submit)="$event.preventDefault(); submit()" novalidate>
          <div class="field">
            <label for="fp-email">Email</label>
            <input
              id="fp-email"
              type="email"
              autocomplete="email"
              [formControl]="email"
              [attr.aria-invalid]="error() ? 'true' : null"
              [attr.aria-describedby]="error() ? 'fp-email-err' : null"
            />
            @if (error(); as err) {
              <span class="field__error" id="fp-email-err">{{ err }}</span>
            }
          </div>
          <button type="submit" class="btn btn--primary btn--block" [disabled]="!backendReady()">
            Send reset link
          </button>
        </form>

        <p class="auth-card__alt"><a routerLink="/login">Back to log in</a></p>
      </section>
    </main>
  `,
  styles: `
    .auth-page--inline {
      min-height: auto;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForgotPassword {
  /** Flips to true only when a real endpoint is wired in. */
  protected readonly backendReady = signal(false);
  private readonly submitted = signal(false);

  protected readonly email = new FormControl('', {
    nonNullable: true,
    validators: [
      Validators.required,
      Validators.email,
      Validators.maxLength(REGISTER_LIMITS.emailMax),
    ],
  });

  protected submit(): void {
    this.submitted.set(true);
    this.email.markAsTouched();
    // Intentionally no HTTP call: no reset endpoint exists.
  }

  protected error(): string | null {
    if (!(this.email.touched || this.submitted())) return null;
    if (this.email.hasError('required')) return 'Email is required';
    if (this.email.hasError('email')) return 'Enter a valid email address';
    if (this.email.hasError('maxlength'))
      return `Email must be at most ${REGISTER_LIMITS.emailMax} characters`;
    return null;
  }
}
