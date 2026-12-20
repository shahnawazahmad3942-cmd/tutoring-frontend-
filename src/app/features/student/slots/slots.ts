// Slot finder and booking flow: pick subject + date range, list available slots, book as DEMO or ACTUAL.
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SubjectService } from '../../../core/services/subject.service';
import { SlotService } from '../../../core/services/slot.service';
import {
  BookingResponse,
  SlotResponse,
  SubjectResponse,
  toLocalDateTime,
} from '../../../core/models/domain.models';
import { toApiError } from '../../../core/models/api-error';
import { BookingFailure, BookingPanel, bookingErrorMessage } from './booking-panel/booking-panel';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { ErrorState } from '../../../shared/components/error-state/error-state';
import { LoadingState } from '../../../shared/components/loading-state/loading-state';
import { PageHeader } from '../../../shared/components/page-header/page-header';

export { bookingErrorMessage };

function pad(n: number): string {
  return String(n).padStart(2, '0');
}
function dateInput(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
/** Parses a yyyy-MM-dd input value as a local date at the given time. */
function parseDay(v: string, h: number, m: number, s: number): Date {
  const [y, mo, d] = v.split('-').map(Number);
  return new Date(y, mo - 1, d, h, m, s);
}

@Component({
  selector: 'app-slots',
  imports: [
    DatePipe,
    ReactiveFormsModule,
    RouterLink,
    EmptyState,
    ErrorState,
    LoadingState,
    PageHeader,
    BookingPanel,
  ],
  templateUrl: './slots.html',
  styleUrl: './slots.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Slots {
  private readonly subjectsApi = inject(SubjectService);
  private readonly slotsApi = inject(SlotService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly form = new FormGroup({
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

  protected readonly subjects = signal<SubjectResponse[]>([]);
  protected readonly subjectsError = signal<string | null>(null);
  /** null = nothing searched yet (initial prompt). */
  protected readonly results = signal<SlotResponse[] | null>(null);
  protected readonly searching = signal(false);
  protected readonly searchError = signal<string | null>(null);
  protected readonly rangeError = signal<string | null>(null);

  protected readonly selected = signal<SlotResponse | null>(null);
  protected readonly bookError = signal<string | null>(null);
  protected readonly confirmation = signal<BookingResponse | null>(null);

  constructor() {
    this.loadSubjects();
  }

  protected loadSubjects(): void {
    this.subjectsError.set(null);
    this.subjectsApi.listActive().subscribe({
      next: (list) => {
        this.subjects.set(list);
        const id = Number(this.route.snapshot.queryParamMap.get('subjectId'));
        if (id && list.some((s) => s.id === id)) {
          this.form.controls.subjectId.setValue(id);
          this.search();
        }
      },
      error: (e) => this.subjectsError.set(toApiError(e).message),
    });
  }

  protected onSubjectChange(event: Event): void {
    const v = (event.target as HTMLSelectElement).value;
    this.form.controls.subjectId.setValue(v ? Number(v) : null);
  }

  protected search(): void {
    this.rangeError.set(null);
    this.searchError.set(null);
    this.confirmation.set(null);
    this.selected.set(null);
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const { subjectId, from, to } = this.form.getRawValue();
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

  protected choose(slot: SlotResponse): void {
    this.selected.set(slot);
    this.bookError.set(null);
    this.confirmation.set(null);
  }

  protected cancelChoice(): void {
    this.selected.set(null);
    this.bookError.set(null);
  }

  protected onBooked(b: BookingResponse): void {
    const id = this.selected()?.id;
    this.confirmation.set(b);
    this.selected.set(null);
    this.results.update((l) => (l ? l.filter((s) => s.id !== id) : l));
  }

  protected onFailed(f: BookingFailure): void {
    this.bookError.set(f.text);
    if (f.slotGone) {
      const id = this.selected()?.id;
      this.results.update((l) => (l ? l.filter((s) => s.id !== id) : l));
      this.selected.set(null);
    }
  }
}
