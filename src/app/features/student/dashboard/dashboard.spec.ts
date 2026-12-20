// Tests the Dashboard: populated view, welcoming empty view, error state and next-session derivation.
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Dashboard, nextUpcoming } from './dashboard';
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

function setup() {
  TestBed.configureTestingModule({
    imports: [Dashboard],
    providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
  });
  const f = TestBed.createComponent(Dashboard);
  const http = TestBed.inject(HttpTestingController);
  return { f, http, el: f.nativeElement as HTMLElement };
}

describe('Dashboard', () => {
  it('picks the earliest future CONFIRMED booking', () => {
    const now = new Date(2026, 0, 10, 12, 0, 0);
    const out = nextUpcoming(
      [
        b(1, '2026-01-01T10:00:00'),
        b(2, '2026-01-20T10:00:00'),
        b(3, '2026-01-12T10:00:00'),
        b(4, '2026-01-11T10:00:00', 'CANCELLED'),
      ],
      now,
    );
    expect(out?.id).toBe(3);
    expect(nextUpcoming([], now)).toBeNull();
  });

  it('shows balance, next session and recent activity', async () => {
    const { f, http, el } = setup();
    http.expectOne((r) => r.url.endsWith('/api/credits/balance')).flush({ userId: 1, balance: 3 });
    http
      .expectOne((r) => r.url.endsWith('/api/credits/history'))
      .flush([
        {
          id: 1,
          delta: 5,
          entryType: 'PURCHASE',
          transactionId: 1,
          bookingId: null,
          createdAt: '2026-01-01T10:00:00',
        },
      ]);
    http.expectOne((r) => r.url.endsWith('/api/bookings')).flush([b(1, '2099-01-01T10:00:00')]);
    await f.whenStable();
    expect(el.querySelector('[data-testid="balance"]')?.textContent).toContain('3 credits');
    expect(el.querySelector('[data-testid="next"]')?.textContent).toContain('S1');
    expect(el.querySelector('.in')?.textContent).toContain('+5');
    expect(el.textContent).not.toContain('Welcome');
  });

  it('welcomes a brand-new student and points at subjects', async () => {
    const { f, http, el } = setup();
    http.expectOne((r) => r.url.endsWith('/api/credits/balance')).flush({ userId: 1, balance: 0 });
    http.expectOne((r) => r.url.endsWith('/api/credits/history')).flush([]);
    http.expectOne((r) => r.url.endsWith('/api/bookings')).flush([]);
    await f.whenStable();
    expect(el.textContent).toContain('Welcome');
    expect(el.querySelector('a[href="/student/subjects"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="no-next"]')).not.toBeNull();
  });

  it('shows an error state when a request fails', async () => {
    const { f, http, el } = setup();
    http
      .expectOne((r) => r.url.endsWith('/api/credits/balance'))
      .flush({ status: 500, message: 'Boom' }, { status: 500, statusText: 'Err' });
    await f.whenStable();
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('Boom');
  });
});
