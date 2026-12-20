// Registration page: typed reactive form matching RegisterRequest, per-field errors, loading and server-error states.
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { toApiError } from '../../../core/models/api-error';
import { REGISTER_LIMITS } from '../../../core/models/auth.models';
import { notBlank } from '../../../shared/validators/not-blank';

type FieldName = 'name' | 'email' | 'password';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Register {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly limits = REGISTER_LIMITS;

  protected readonly form = this.fb.group({
    name: this.fb.control('', [
      Validators.required,
      notBlank,
      Validators.maxLength(REGISTER_LIMITS.nameMax),
    ]),
    email: this.fb.control('', [
      Validators.required,
      notBlank,
      Validators.email,
      Validators.maxLength(REGISTER_LIMITS.emailMax),
    ]),
    password: this.fb.control('', [
      Validators.required,
      Validators.minLength(REGISTER_LIMITS.passwordMin),
      Validators.maxLength(REGISTER_LIMITS.passwordMax),
    ]),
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
    this.auth.register(this.form.getRawValue()).subscribe({
      next: () => {
        this.loading.set(false);
        void this.router.navigateByUrl('/');
      },
      error: (err: unknown) => {
        const e = toApiError(err);
        this.loading.set(false);
        this.fieldErrors.set(e.fieldErrors);
        this.serverError.set(e.message);
      },
    });
  }

  protected errorFor(name: FieldName): string | null {
    const server = this.fieldErrors()[name];
    if (server) return server;
    const c = this.form.controls[name];
    if (!c.touched || !c.errors) return null;
    const label = name === 'name' ? 'Name' : name === 'email' ? 'Email' : 'Password';
    if (c.errors['required']) return `${label} is required`;
    if (c.errors['email']) return 'Email must be valid';
    if (c.errors['maxlength'] && name === 'password') {
      return `Password must be between ${REGISTER_LIMITS.passwordMin} and ${REGISTER_LIMITS.passwordMax} characters`;
    }
    if (c.errors['minlength']) {
      return `Password must be between ${REGISTER_LIMITS.passwordMin} and ${REGISTER_LIMITS.passwordMax} characters`;
    }
    if (c.errors['maxlength']) return `${label} must not exceed 255 characters`;
    return null;
  }

  protected clearServerErrors(): void {
    if (this.serverError() || Object.keys(this.fieldErrors()).length) {
      this.serverError.set(null);
      this.fieldErrors.set({});
    }
  }
}
