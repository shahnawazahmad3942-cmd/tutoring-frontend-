// Slot detail: subject, time, duration, status; books via the shared booking panel when the slot is AVAILABLE.
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SlotService } from '../../../../core/services/slot.service';
import { BookingResponse, SlotResponse, SlotStatus } from '../../../../core/models/domain.models';
import { toApiError } from '../../../../core/models/api-error';
import { ErrorState } from '../../../../shared/components/error-state/error-state';
import { LoadingState } from '../../../../shared/components/loading-state/loading-state';
import { PageHeader } from '../../../../shared/components/page-header/page-header';
import { BookingFailure, BookingPanel } from '../booking-panel/booking-panel';

const STATUS_BADGE: Record<SlotStatus, string> = {
  AVAILABLE: 'badge--success',
  BOOKED: 'badge--info',
  CANCELLED: 'badge--neutral',
  COMPLETED: 'badge--neutral',
};

/** Human duration between two timezone-free ISO strings, e.g. "1 h 30 min". */
export function formatDuration(start: string, end: string): string {
  const mins = Math.round((new Date(end).getTime() - new Date(start).getTime()) / 60000);
  if (!Number.isFinite(mins) || mins <= 0) return 'Unknown';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return [h ? `${h} h` : '', m ? `${m} min` : ''].filter(Boolean).join(' ');
}

@Component({
  selector: 'app-slot-detail',
  imports: [DatePipe, RouterLink, BookingPanel, ErrorState, LoadingState, PageHeader],
  templateUrl: './slot-detail.html',
  styleUrl: '../../student-common.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SlotDetail {
  private readonly api = inject(SlotService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly slot = signal<SlotResponse | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly notFound = signal(false);
  protected readonly bookError = signal<string | null>(null);
  protected readonly confirmation = signal<BookingResponse | null>(null);
  private id = NaN;

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((p) => {
      this.id = Number(p.get('id'));
      this.confirmation.set(null);
      this.bookError.set(null);
      this.load();
    });
  }

  protected badge(s: SlotStatus): string {
    return STATUS_BADGE[s];
  }

  protected label(s: SlotStatus): string {
    return s.charAt(0) + s.slice(1).toLowerCase();
  }

  protected duration(s: SlotResponse): string {
    return formatDuration(s.startTime, s.endTime);
  }

  protected load(): void {
    this.error.set(null);
    this.notFound.set(false);
    if (!Number.isInteger(this.id) || this.id < 1) {
      this.loading.set(false);
      this.notFound.set(true);
      return;
    }
    this.loading.set(true);
    this.api.getById(this.id).subscribe({
      next: (s) => {
        this.slot.set(s);
        this.loading.set(false);
      },
      error: (e) => {
        const err = toApiError(e);
        this.notFound.set(err.status === 404);
        this.error.set(err.message);
        this.loading.set(false);
      },
    });
  }

  protected onBooked(b: BookingResponse): void {
    this.confirmation.set(b);
    this.bookError.set(null);
  }

  /** On a taken slot, re-read the real status from the server so the page stops offering to book it. */
  protected onFailed(f: BookingFailure): void {
    this.bookError.set(f.text);
    if (f.slotGone) {
      this.api
        .getById(this.id)
        .subscribe({ next: (s) => this.slot.set(s), error: () => undefined });
    }
  }
}
