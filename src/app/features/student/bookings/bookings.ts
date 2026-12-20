// The student's bookings: upcoming first (soonest), then past ones (most recent first), with status badges and a cancel flow (inert until the backend supports it).
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BookingService } from '../../../core/services/booking.service';
import {
  BookingResponse,
  BookingStatus,
  toLocalDateTime,
} from '../../../core/models/domain.models';
import { toApiError } from '../../../core/models/api-error';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { ErrorState } from '../../../shared/components/error-state/error-state';
import { LoadingState } from '../../../shared/components/loading-state/loading-state';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { PendingBackend } from '../../../shared/components/pending-backend/pending-backend';

const STATUS_BADGE: Record<BookingStatus, string> = {
  CONFIRMED: 'badge--info',
  COMPLETED: 'badge--success',
  CANCELLED: 'badge--neutral',
  NO_SHOW: 'badge--danger',
};

/** Upcoming (start >= now) ascending first, then past descending. ISO local strings compare lexicographically. */
export function sortBookings(list: BookingResponse[], now: Date): BookingResponse[] {
  const pad = (n: number) => String(n).padStart(2, '0');
  const nowIso = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  const upcoming = list
    .filter((b) => b.startTime >= nowIso)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
  const past = list
    .filter((b) => b.startTime < nowIso)
    .sort((a, b) => b.startTime.localeCompare(a.startTime));
  return [...upcoming, ...past];
}

@Component({
  selector: 'app-bookings',
  imports: [DatePipe, RouterLink, EmptyState, ErrorState, LoadingState, PageHeader, PendingBackend],
  templateUrl: './bookings.html',
  styleUrl: './bookings.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Bookings {
  private readonly bookings = inject(BookingService);
  protected readonly items = signal<BookingResponse[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  /** Local "now" at load time, used to decide which bookings are still in the future. */
  private readonly nowIso = signal(toLocalDateTime(new Date()));
  /** Id of the booking whose cancel confirmation is open. */
  protected readonly cancelling = signal<number | null>(null);
  /** No cancel endpoint exists in BookingController; flip when the backend adds one. */
  protected readonly backendReady = signal(false);

  constructor() {
    this.load();
  }

  protected badge(s: BookingStatus): string {
    return STATUS_BADGE[s];
  }

  protected label(s: BookingStatus): string {
    return s === 'NO_SHOW' ? 'No show' : s.charAt(0) + s.slice(1).toLowerCase();
  }

  /** Only a CONFIRMED booking that has not started yet can be cancelled. */
  protected canCancel(b: BookingResponse): boolean {
    return b.status === 'CONFIRMED' && b.startTime >= this.nowIso();
  }

  protected askCancel(id: number): void {
    this.cancelling.set(id);
  }

  protected keep(): void {
    this.cancelling.set(null);
  }

  protected load(): void {
    this.nowIso.set(toLocalDateTime(new Date()));
    this.cancelling.set(null);
    this.loading.set(true);
    this.error.set(null);
    this.bookings.listMine().subscribe({
      next: (list) => {
        this.items.set(sortBookings(list, new Date()));
        this.loading.set(false);
      },
      error: (e) => {
        this.error.set(toApiError(e).message);
        this.loading.set(false);
      },
    });
  }
}
