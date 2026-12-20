// Tests the Bookings page: ordering helper and status rendering.
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Bookings, sortBookings } from './bookings';
import { BookingResponse } from '../../../core/models/domain.models';

const b = (id: number, startTime: string, status: BookingResponse['status'] = 'CONFIRMED') =>
  ({
    id,
    slotId: id,
    subjectName: 'S' + id,
    startTime,
    endTime: startTime,
    type: 'DEMO',
    status,
    createdAt: '',
  }) as BookingResponse;

describe('Bookings', () => {
  it('sorts upcoming ascending then past descending', () => {
    const now = new Date(2026, 0, 10, 12, 0, 0);
    const out = sortBookings(
      [
        b(1, '2026-01-01T10:00:00'),
        b(2, '2026-01-20T10:00:00'),
        b(3, '2026-01-12T10:00:00'),
        b(4, '2026-01-05T10:00:00'),
      ],
      now,
    );
    expect(out.map((x) => x.id)).toEqual([3, 2, 4, 1]);
  });

  it('renders a semantic status badge', async () => {
    TestBed.configureTestingModule({
      imports: [Bookings],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const f = TestBed.createComponent(Bookings);
    TestBed.inject(HttpTestingController)
      .expectOne((r) => r.url.endsWith('/api/bookings'))
      .flush([b(1, '2099-01-01T10:00:00', 'NO_SHOW')]);
    await f.whenStable();
    const badge = (f.nativeElement as HTMLElement).querySelector('.badge--danger');
    expect(badge?.textContent).toContain('No show');
  });

  it('offers cancel only for future confirmed bookings and keeps the confirm inert', async () => {
    TestBed.configureTestingModule({
      imports: [Bookings],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const f = TestBed.createComponent(Bookings);
    const http = TestBed.inject(HttpTestingController);
    http
      .expectOne((r) => r.url.endsWith('/api/bookings'))
      .flush([
        b(1, '2099-01-01T10:00:00'),
        b(2, '2099-01-02T10:00:00', 'CANCELLED'),
        b(3, '2000-01-01T10:00:00'),
      ]);
    await f.whenStable();
    const el = f.nativeElement as HTMLElement;
    const cancels = el.querySelectorAll<HTMLButtonElement>('button.btn--danger');
    expect(cancels.length).toBe(1);
    cancels[0].click();
    await f.whenStable();
    expect(el.querySelector('.confirm')?.textContent).toContain('Cancel your S1 session?');
    expect(el.querySelector('app-pending-backend')?.textContent).toContain(
      'POST /api/bookings/{id}/cancel',
    );
    expect(el.querySelector<HTMLButtonElement>('.confirm .btn--danger')!.disabled).toBe(true);
    http.expectNone((r) => r.method !== 'GET');
    el.querySelector<HTMLButtonElement>('.confirm .btn--ghost')!.click();
    await f.whenStable();
    expect(el.querySelector('.confirm')).toBeNull();
  });
});
