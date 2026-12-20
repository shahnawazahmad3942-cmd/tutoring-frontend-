// Admin slots page: filter by subject + date range (all mandatory), then create, edit and cancel open slots.
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { SlotService } from '../../../core/services/slot.service';
import { SubjectService } from '../../../core/services/subject.service';
import { SlotResponse, SubjectResponse, toLocalDateTime } from '../../../core/models/domain.models';
import { toApiError } from '../../../core/models/api-error';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { ErrorState } from '../../../shared/components/error-state/error-state';
import { LoadingState } from '../../../shared/components/loading-state/loading-state';
import { PageHeader } from '../../../shared/components/page-header/page-header';

function pad(n: number): string {
  return String(n).padStart(2, '0');
}
function dateInput(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function parseDay(v: string, h: number, m: number, s: number): Date {
  const [y, mo, d] = v.split('-').map(Number);
  return new Date(y, mo - 1, d, h, m, s);
}
/** Mirrors @Future on startTime. */
export function startInFuture(c: AbstractControl): ValidationErrors | null {
  if (!c.value) return null;
  return new Date(c.value).getTime() > Date.now() ? null : { past: true };
}
/** Mirrors @ValidTimeRange: endTime must be strictly after startTime. */
export function endAfterStart(g: AbstractControl): ValidationErrors | null {
  const s = g.get('startTime')?.value;
  const e = g.get('endTime')?.value;
  if (!s || !e) return null;
  return new Date(e).getTime() > new Date(s).getTime() ? null : { range: true };
}

@Component({
  selector: 'app-admin-slots',
  imports: [
    RouterLink,
    DatePipe,
    ReactiveFormsModule,
    EmptyState,
    ErrorState,
    LoadingState,
    PageHeader,
  ],
  templateUrl: './slots.html',
  styleUrl: '../admin-common.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminSlots {
  private readonly slotsApi = inject(SlotService);
  private readonly subjectsApi = inject(SubjectService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly subjects = signal<SubjectResponse[]>([]);
  protected readonly subjectsError = signal<string | null>(null);
  /** null = nothing searched yet (initial prompt). */
  protected readonly results = signal<SlotResponse[] | null>(null);
  protected readonly searching = signal(false);
  protected readonly searchError = signal<string | null>(null);
  protected readonly rangeError = signal<string | null>(null);

  protected readonly formOpen = signal(false);
  protected readonly editingId = signal<number | null>(null);
  protected readonly saving = signal(false);
  protected readonly formError = signal<string | null>(null);
  protected readonly confirmingId = signal<number | null>(null);
  protected readonly actionError = signal<string | null>(null);

  protected readonly filter = new FormGroup({
    subjectId: new FormControl<number | null>(null, Validators.required),
    from: new FormControl(dateInput(new Date()), {
      nonNullable: true,
      validators: Validators.required,
    }),
    to: new FormControl(dateInput(new Date(Date.now() + 14 * 86400000)), {
      nonNullable: true,
      validators: Validators.required,
    }),
  });

  protected readonly form = new FormGroup(
    {
      subjectId: new FormControl<number | null>(null, Validators.required),
      startTime: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, startInFuture],
      }),
      endTime: new FormControl('', { nonNullable: true, validators: Validators.required }),
    },
    { validators: endAfterStart },
  );

  constructor() {
    this.loadSubjects();
  }

  protected loadSubjects(): void {
    this.subjectsError.set(null);
    this.subjectsApi.listAll().subscribe({
      next: (list) => this.subjects.set(list),
      error: (e) => this.subjectsError.set(toApiError(e).message),
    });
  }

  protected activeSubjects(): SubjectResponse[] {
    return this.subjects().filter((s) => s.active);
  }

  protected search(): void {
    this.rangeError.set(null);
    this.searchError.set(null);
    this.actionError.set(null);
    this.filter.markAllAsTouched();
    if (this.filter.invalid) return;
    const { subjectId, from, to } = this.filter.getRawValue();
    const start = parseDay(from, 0, 0, 0);
    const end = parseDay(to, 23, 59, 59);
    if (end < start) {
      this.rangeError.set('The end date must be on or after the start date.');
      return;
    }
    this.searching.set(true);
    this.slotsApi
      .listAvailable({
        subjectId: subjectId as number,
        from: toLocalDateTime(start),
        to: toLocalDateTime(end),
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (list) => {
          this.results.set([...list].sort((a, b) => a.startTime.localeCompare(b.startTime)));
          this.searching.set(false);
        },
        error: (e) => {
          this.searchError.set(toApiError(e).message);
          this.searching.set(false);
        },
      });
  }

  protected openCreate(): void {
    this.editingId.set(null);
    this.form.reset({
      subjectId: this.filter.controls.subjectId.value,
      startTime: '',
      endTime: '',
    });
    this.formError.set(null);
    this.formOpen.set(true);
  }

  protected openEdit(s: SlotResponse): void {
    this.editingId.set(s.id);
    this.form.reset({
      subjectId: s.subjectId,
      startTime: s.startTime.slice(0, 16),
      endTime: s.endTime.slice(0, 16),
    });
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
    const req = {
      subjectId: v.subjectId as number,
      startTime: toLocalDateTime(new Date(v.startTime)),
      endTime: toLocalDateTime(new Date(v.endTime)),
    };
    const id = this.editingId();
    this.saving.set(true);
    this.formError.set(null);
    (id === null ? this.slotsApi.create(req) : this.slotsApi.update(id, req)).subscribe({
      next: () => {
        this.saving.set(false);
        this.formOpen.set(false);
        if (this.filter.valid) this.search();
      },
      error: (e) => {
        this.saving.set(false);
        this.formError.set(toApiError(e).message);
      },
    });
  }

  protected askCancel(id: number): void {
    this.actionError.set(null);
    this.confirmingId.set(id);
  }

  protected keep(): void {
    this.confirmingId.set(null);
  }

  protected cancelSlot(id: number): void {
    this.slotsApi.cancel(id).subscribe({
      next: () => {
        this.confirmingId.set(null);
        this.results.update((l) => (l ? l.filter((s) => s.id !== id) : l));
      },
      error: (e) => {
        this.confirmingId.set(null);
        this.actionError.set(toApiError(e).message);
      },
    });
  }
}
