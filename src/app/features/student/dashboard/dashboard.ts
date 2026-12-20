// Student dashboard: credit balance, next upcoming session, recent ledger activity and quick actions, from real endpoints only.
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { CreditService } from '../../../core/services/credit.service';
import { BookingService } from '../../../core/services/booking.service';
import {
  BookingResponse,
  LedgerEntryResponse,
  toLocalDateTime,
} from '../../../core/models/domain.models';
import { toApiError } from '../../../core/models/api-error';
import { ErrorState } from '../../../shared/components/error-state/error-state';
import { LoadingState } from '../../../shared/components/loading-state/loading-state';
import { PageHeader } from '../../../shared/components/page-header/page-header';

const ENTRY_LABEL: Record<string, string> = {
  PURCHASE: 'Purchase',
  HOLD: 'Booking hold',
  REFUND: 'Refund',
  CONSUME: 'Session used',
  EXPIRY: 'Expired',
};

/** Earliest CONFIRMED booking that has not started yet, or null. */
export function nextUpcoming(list: BookingResponse[], now: Date): BookingResponse | null {
  const nowIso = toLocalDateTime(now);
  const upcoming = list
    .filter((b) => b.status === 'CONFIRMED' && b.startTime >= nowIso)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
  return upcoming[0] ?? null;
}

@Component({
  selector: 'app-dashboard',
  imports: [DatePipe, RouterLink, ErrorState, LoadingState, PageHeader],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dashboard {
  private readonly credits = inject(CreditService);
  private readonly bookings = inject(BookingService);

  protected readonly balance = signal(0);
  protected readonly next = signal<BookingResponse | null>(null);
  protected readonly recent = signal<LedgerEntryResponse[]>([]);
  protected readonly totalBookings = signal(0);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  /** A brand-new student: nothing booked, no credits, no activity. */
  protected readonly isNew = computed(
    () => this.totalBookings() === 0 && this.balance() === 0 && this.recent().length === 0,
  );

  constructor() {
    this.load();
  }

  protected label(type: string): string {
    return ENTRY_LABEL[type] ?? type;
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(null);
    forkJoin({
      bal: this.credits.getBalance(),
      history: this.credits.getHistory(),
      mine: this.bookings.listMine(),
    }).subscribe({
      next: ({ bal, history, mine }) => {
        this.balance.set(bal.balance);
        this.recent.set(
          [...history].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5),
        );
        this.totalBookings.set(mine.length);
        this.next.set(nextUpcoming(mine, new Date()));
        this.loading.set(false);
      },
      error: (e) => {
        this.error.set(toApiError(e).message);
        this.loading.set(false);
      },
    });
  }
}
