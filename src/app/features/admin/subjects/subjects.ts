// Admin subjects page: list active and inactive subjects, create/edit via a typed form, deactivate with confirmation.
import { RouterLink } from '@angular/router';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { SubjectService } from '../../../core/services/subject.service';
import { SubjectRequest, SubjectResponse } from '../../../core/models/domain.models';
import { toApiError } from '../../../core/models/api-error';
import { notBlank } from '../../../shared/validators/not-blank';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { ErrorState } from '../../../shared/components/error-state/error-state';
import { LoadingState } from '../../../shared/components/loading-state/loading-state';
import { PageHeader } from '../../../shared/components/page-header/page-header';

@Component({
  selector: 'app-admin-subjects',
  imports: [RouterLink, ReactiveFormsModule, EmptyState, ErrorState, LoadingState, PageHeader],
  templateUrl: './subjects.html',
  styleUrl: '../admin-common.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminSubjects {
  private readonly api = inject(SubjectService);

  protected readonly subjects = signal<SubjectResponse[] | null>(null);
  protected readonly loadError = signal<string | null>(null);
  protected readonly formOpen = signal(false);
  protected readonly editingId = signal<number | null>(null);
  protected readonly saving = signal(false);
  protected readonly formError = signal<string | null>(null);
  protected readonly confirmingId = signal<number | null>(null);
  protected readonly actionError = signal<string | null>(null);

  protected readonly form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, notBlank, Validators.maxLength(255)],
    }),
    description: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(1000)],
    }),
  });

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loadError.set(null);
    this.api.listAll().subscribe({
      next: (list) => this.subjects.set(list),
      error: (e) => this.loadError.set(toApiError(e).message),
    });
  }

  protected openCreate(): void {
    this.editingId.set(null);
    this.form.reset({ name: '', description: '' });
    this.formError.set(null);
    this.formOpen.set(true);
  }

  protected openEdit(s: SubjectResponse): void {
    this.editingId.set(s.id);
    this.form.reset({ name: s.name, description: s.description ?? '' });
    this.formError.set(null);
    this.formOpen.set(true);
  }

  protected closeForm(): void {
    this.formOpen.set(false);
  }

  protected save(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.saving()) return;
    const v = this.form.getRawValue();
    const req: SubjectRequest = { name: v.name.trim(), description: v.description.trim() || null };
    const id = this.editingId();
    this.saving.set(true);
    this.formError.set(null);
    (id === null ? this.api.create(req) : this.api.update(id, req)).subscribe({
      next: () => {
        this.saving.set(false);
        this.formOpen.set(false);
        this.load();
      },
      error: (e) => {
        this.saving.set(false);
        this.formError.set(toApiError(e).message);
      },
    });
  }

  protected askDeactivate(id: number): void {
    this.actionError.set(null);
    this.confirmingId.set(id);
  }

  protected cancelDeactivate(): void {
    this.confirmingId.set(null);
  }

  protected deactivate(id: number): void {
    this.api.deactivate(id).subscribe({
      next: () => {
        this.confirmingId.set(null);
        this.load();
      },
      error: (e) => {
        this.confirmingId.set(null);
        this.actionError.set(toApiError(e).message);
      },
    });
  }
}
