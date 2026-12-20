// Login page: typed reactive form, inline validation, loading and server-error states.
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { safeReturnUrl } from '../../../core/utils/safe-return-url';
import { AuthService } from '../../../core/services/auth.service';
import { toApiError } from '../../../core/models/api-error';
import { notBlank } from '../../../shared/validators/not-blank';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Login {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly form = this.fb.group({
    email: this.fb.control('', [Validators.required, notBlank]),
    password: this.fb.control('', [Validators.required, notBlank]),
  });

  protected readonly loading = signal(false);
  protected readonly serverError = signal<string | null>(null);
  protected readonly fieldErrors = signal<Record<string, string>>({});

  protected submit(): void {
    if (this.loading()) return;
    this.serverError.set(null);
    this.fieldErrors.set({});
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.auth.login(this.form.getRawValue()).subscribe({
      next: () => {
        this.loading.set(false);
        void this.router.navigateByUrl(
          safeReturnUrl(this.route.snapshot.queryParamMap.get('returnUrl')) ?? '/',
        );
      },
      error: (err: unknown) => {
        const e = toApiError(err);
        this.loading.set(false);
        this.fieldErrors.set(e.fieldErrors);
        this.serverError.set(e.message);
      },
    });
  }

  protected errorFor(name: 'email' | 'password'): string | null {
    const server = this.fieldErrors()[name];
    if (server) return server;
    const c = this.form.controls[name];
    if (!c.touched || !c.errors) return null;
    return name === 'email' ? 'Email is required' : 'Password is required';
  }

  protected clearServerErrors(): void {
    if (this.serverError() || Object.keys(this.fieldErrors()).length) {
      this.serverError.set(null);
      this.fieldErrors.set({});
    }
  }
}
