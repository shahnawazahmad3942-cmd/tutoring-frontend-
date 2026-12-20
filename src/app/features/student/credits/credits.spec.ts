// Tests the Credits page: balance, signed deltas and colour classes.
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Credits } from './credits';

describe('Credits', () => {
  it('shows balance and signed ledger entries', async () => {
    TestBed.configureTestingModule({
      imports: [Credits],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const f = TestBed.createComponent(Credits);
    const http = TestBed.inject(HttpTestingController);
    http.expectOne((r) => r.url.endsWith('/api/credits/balance')).flush({ userId: 1, balance: 4 });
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
        {
          id: 2,
          delta: -1,
          entryType: 'HOLD',
          transactionId: null,
          bookingId: 3,
          createdAt: '2026-01-02T10:00:00',
        },
      ]);
    await f.whenStable();
    const el = f.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="balance"]')?.textContent).toContain('4 credits');
    expect(el.querySelector('.in')?.textContent).toContain('+5');
    expect(el.querySelector('.out')?.textContent).toContain('-1');
    expect(el.querySelector('app-pending-backend')?.textContent).toContain('/api/credits/expiry');
  });
});
