// Admin user management page: full list, search, role filter, row actions and invite form, all inert (no UserController exists).
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Role } from '../../../core/models/domain.models';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { PendingBackend } from '../../../shared/components/pending-backend/pending-backend';
import { notBlank } from '../../../shared/validators/not-blank';

@Component({
  selector: 'app-admin-users',
  imports: [ReactiveFormsModule, RouterLink, PageHeader, PendingBackend],
  templateUrl: './users.html',
  styleUrl: '../admin-common.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminUsers {
  /** Flip to true once the proposed user endpoints exist and are wired. */
  protected readonly backendReady = signal(false);
  protected readonly inviteOpen = signal(false);
  protected readonly roles: Role[] = ['ADMIN', 'STUDENT'];
  protected readonly columns = ['Name', 'Email', 'Role', 'Joined', 'Status', 'Actions'];
  protected readonly rowActions = [
    { label: 'View', endpoint: 'GET /api/admin/users/{id}' },
    { label: 'Change role', endpoint: 'PUT /api/admin/users/{id}/role' },
    { label: 'Deactivate', endpoint: 'PUT /api/admin/users/{id}/deactivate' },
  ];

  protected readonly filters = new FormGroup({
    search: new FormControl('', { nonNullable: true }),
    role: new FormControl('', { nonNullable: true }),
  });

  protected readonly invite = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, notBlank, Validators.maxLength(255)],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email, Validators.maxLength(255)],
    }),
    role: new FormControl<Role>('STUDENT', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  protected toggleInvite(): void {
    this.inviteOpen.update((v) => !v);
  }

  protected submitInvite(): void {
    // Validates only; no HTTP call is made until the backend exists.
    this.invite.markAllAsTouched();
  }

  protected reset(): void {
    this.filters.reset();
  }
}
