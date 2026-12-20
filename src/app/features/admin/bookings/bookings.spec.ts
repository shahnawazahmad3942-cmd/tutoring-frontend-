// Tests the admin Bookings tool: states the backend gap, completes by ID, surfaces server errors.
import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AdminBookings, statusBadge } from './bookings';

function setup() {
  TestBed.configureTestingModule({
    imports: [AdminBookings],
    providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
  });
  const f = TestBed.createComponent(AdminBookings);
  f.detectChanges();
  return { f, http: TestBed.inject(HttpTestingController), el: f.nativeElement as HTMLElement };
}

function submit(ctx: ReturnType<typeof setup>, id: string) {
  const i = ctx.el.querySelector<HTMLInputElement>('#bookingId')!;
  i.value = id;
  i.dispatchEvent(new Event('input'));
  ctx.el.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit'));
}

describe('AdminBookings', () => {
  it('explains that listing all bookings is not possible', () => {
    expect(setup().el.textContent).toContain('no admin endpoint');
  });

  it('requires an ID before calling the server', async () => {
    const ctx = setup();
    submit(ctx, '');
    await ctx.f.whenStable();
    ctx.http.expectNone(() => true);
    expect(ctx.el.textContent).toContain('Enter a booking ID');
  });

  it('completes a booking and shows the result', async () => {
    const ctx = setup();
    submit(ctx, '7');
    const req = ctx.http.expectOne((r) => r.url.endsWith('/api/bookings/7/complete'));
    expect(req.request.method).toBe('PUT');
    req.flush({
      id: 7,
      slotId: 1,
      subjectName: 'Maths',
      startTime: '2020-01-01T10:00:00',
      endTime: '2020-01-01T11:00:00',
      type: 'ACTUAL',
      status: 'COMPLETED',
      createdAt: '',
    });
    await ctx.f.whenStable();
    expect(ctx.el.querySelector('.success')?.textContent).toContain('Booking #7 completed');
  });

  it('shows the real server error', async () => {
    const ctx = setup();
    submit(ctx, '8');
    ctx.http
      .expectOne((r) => r.url.endsWith('/api/bookings/8/complete'))
      .flush(
        { status: 400, message: 'This session has not finished yet' },
        { status: 400, statusText: 'Bad Request' },
      );
    await ctx.f.whenStable();
    expect(ctx.el.querySelector('[role="alert"]')?.textContent).toContain('not finished yet');
  });

  it('uses the same status colours as the student page', () => {
    expect(statusBadge('CONFIRMED')).toBe('badge--info');
    expect(statusBadge('COMPLETED')).toBe('badge--success');
    expect(statusBadge('NO_SHOW')).toBe('badge--danger');
    expect(statusBadge('CANCELLED')).toBe('badge--neutral');
  });
});
