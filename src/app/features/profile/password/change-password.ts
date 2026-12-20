// Change-password page: fully validated typed form; submit is inert because no password endpoint exists yet.
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { REGISTER_LIMITS } from '../../../core/models/auth.models';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { PendingBackend } from '../../../shared/components/pending-backend/pending-backend';
import { notBlank } from '../../../shared/validators/not-blank';
import { newDiffersFromCurrent, passwordsMatch } from '../../../shared/validators/password-rules';

type Field = 'currentPassword' | 'newPassword' | 'confirmPassword';

@Component({
  selector: 'app-change-password',
  imports: [ReactiveFormsModule, RouterLink, PageHeader, PendingBackend],
  templateUrl: './change-password.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChangePassword {
  protected readonly limits = REGISTER_LIMITS;
  /** Flips to true only when a real endpoint is wired in; keeps submit inert until then. */
  protected readonly backendReady = signal(false);
  protected readonly submitted = signal(false);

  protected readonly form = new FormGroup(
    {
      currentPassword: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, notBlank],
      }),
      newPassword: new FormControl('', {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.minLength(REGISTER_LIMITS.passwordMin),
          Validators.maxLength(REGISTER_LIMITS.passwordMax),
        ],
      }),
      confirmPassword: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
    },
    { validators: [passwordsMatch, newDiffersFromCurrent] },
  );

  protected submit(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    // Intentionally no HTTP call: PUT /api/auth/password does not exist in any controller.
  }

  protected errorFor(name: Field): string | null {
    const c = this.form.controls[name];
    if (!(c.touched || this.submitted())) return null;
    if (name === 'currentPassword' && c.errors) return 'Current password is required';
    if (name === 'newPassword') {
      if (c.hasError('required')) return 'New password is required';
      if (c.hasError('minlength')) return `Use at least ${REGISTER_LIMITS.passwordMin} characters`;
      if (c.hasError('maxlength')) return `Use at most ${REGISTER_LIMITS.passwordMax} characters`;
      if (this.form.hasError('sameAsCurrent'))
        return 'New password must differ from the current one';
    }
    if (name === 'confirmPassword') {
      if (c.hasError('required')) return 'Please confirm the new password';
      if (this.form.hasError('mismatch')) return 'Passwords do not match';
    }
    return null;
  }
}
