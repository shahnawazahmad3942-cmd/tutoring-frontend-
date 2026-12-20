// Booking panel shared by the slot finder and slot detail: DEMO/ACTUAL choice, credit-cost copy, create call and error mapping.
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { BookingService } from '../../../../core/services/booking.service';
import { CreditService } from '../../../../core/services/credit.service';
import { BookingResponse, BookingType, SlotResponse } from '../../../../core/models/domain.models';
import { ApiError, toApiError } from '../../../../core/models/api-error';

export interface BookingFailure {
  text: string;
  slotGone: boolean;
}

/**
 * Maps a booking failure to an actionable message. The backend answers 400 with
 * "This slot is no longer available" when another student got the slot first.
 */
export function bookingErrorMessage(err: ApiError): BookingFailure {
  const m = err.message.toLowerCase();
  if (m.includes('no longer available') || m.includes('already started') || err.status === 404) {
    return {
      text: 'This slot was just taken or is no longer open. Pick another slot from the list below.',
      slotGone: true,
    };
  }
  if (m.includes('insufficient credits')) {
    return {
      text: 'You do not have enough credits for an actual booking. Choose a demo booking instead, or check your credits.',
      slotGone: false,
    };
  }
  return { text: err.message, slotGone: false };
}

@Component({
  selector: 'app-booking-panel',
  imports: [DatePipe],
  templateUrl: './booking-panel.html',
  styleUrl: './booking-panel.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookingPanel {
  private readonly bookings = inject(BookingService);
  private readonly credits = inject(CreditService);

  readonly slot = input.required<SlotResponse>();
  /** Show the Cancel button (finder) or not (detail page). */
  readonly dismissible = input(true);
  readonly booked = output<BookingResponse>();
  readonly failed = output<BookingFailure>();
  readonly dismissed = output<void>();

  /** Resets to DEMO whenever a different slot is passed in. */
  protected readonly type = linkedSignal<SlotResponse, BookingType>({
    source: this.slot,
    computation: () => 'DEMO',
  });
  protected readonly busy = signal(false);

  protected setType(t: BookingType): void {
    this.type.set(t);
  }

  protected confirm(): void {
    if (this.busy()) return;
    this.busy.set(true);
    this.bookings.create({ slotId: this.slot().id, type: this.type() }).subscribe({
      next: (b) => {
        this.busy.set(false);
        this.credits.refreshBalance();
        this.booked.emit(b);
      },
      error: (e) => {
        this.busy.set(false);
        this.failed.emit(bookingErrorMessage(toApiError(e)));
      },
    });
  }
}
