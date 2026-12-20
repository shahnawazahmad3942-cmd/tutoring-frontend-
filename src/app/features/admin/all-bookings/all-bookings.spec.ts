// Tests the inert admin all-bookings page: headers, filters, pending panel, no booking-list call, links.
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AdminAllBookings } from './all-bookings';

describe('AdminAllBookings', () => {
  it('renders headers, filters, pending panel and links without listing bookings', async () => {
    TestBed.configureTestingModule({
      imports: [AdminAllBookings],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const f = TestBed.createComponent(AdminAllBookings);
    const http = TestBed.inject(HttpTestingController);
    http
      .expectOne((r) => r.url.endsWith('/api/subjects/all'))
      .flush([{ id: 7, name: 'Maths', description: null, active: true }]);
    await f.whenStable();
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;
    const heads = Array.from(el.querySelectorAll('th')).map((t) => t.textContent?.trim());
    expect(heads).toEqual([
      'Student',
      'Subject',
      'Slot time',
      'Type',
      'Status',
      'Booked at',
      'Actions',
    ]);
    expect(el.querySelector('#f-status')).not.toBeNull();
    expect(el.querySelector('#f-subject')?.textContent).toContain('Maths');
    expect(el.textContent).toContain('GET /api/admin/bookings');
    expect(el.querySelector<HTMLButtonElement>('button.btn--primary')?.disabled).toBe(true);
    expect(el.querySelector('a[href="/admin/bookings"]')).not.toBeNull();
    expect(el.querySelector('a[href="/admin"]')).not.toBeNull();
    http.expectNone((r) => r.url.endsWith('/api/bookings'));
  });
});
