// Admin bookings page: a "mark booking complete" tool. No endpoint lists all bookings for an admin, so a booking ID is entered by hand.
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { BookingService } from '../../../core/services/booking.service';
import { BookingResponse, BookingStatus } from '../../../core/models/domain.models';
import { toApiError } from '../../../core/models/api-error';
import { PageHeader } from '../../../shared/components/page-header/page-header';

/** Same colour mapping as the student bookings page. */
export function statusBadge(s: BookingStatus): string {
  switch (s) {
    case 'CONFIRMED':
      return 'badge--info';
    case 'COMPLETED':
      return 'badge--success';
    case 'NO_SHOW':
      return 'badge--danger';
    default:
      return 'badge--neutral';
  }
}

@Component({
  selector: 'app-admin-bookings',
  imports: [RouterLink, DatePipe, ReactiveFormsModule, PageHeader],
  templateUrl: './bookings.html',
  styleUrl: '../admin-common.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminBookings {
  private readonly api = inject(BookingService);

  protected readonly form = new FormGroup({
    id: new FormControl<number | null>(null, [Validators.required, Validators.min(1)]),
  });
  protected readonly submitting = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly result = signal<BookingResponse | null>(null);
  protected readonly badge = statusBadge;

  protected complete(): void {
    this.form.markAllAsTouched();
    const id = this.form.controls.id.value;
    if (this.form.invalid || id === null || this.submitting()) return;
    this.submitting.set(true);
    this.error.set(null);
    this.result.set(null);
    this.api.complete(id).subscribe({
      next: (b) => {
        this.submitting.set(false);
        this.result.set(b);
      },
      error: (e) => {
        this.submitting.set(false);
        this.error.set(toApiError(e).message);
      },
    });
  }
}
