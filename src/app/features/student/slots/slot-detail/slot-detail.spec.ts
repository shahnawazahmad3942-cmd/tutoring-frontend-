// Tests SlotDetail: duration helper, booking via the shared panel, taken-slot handling, non-available slot.
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { SlotDetail, formatDuration } from './slot-detail';
import { CreditService } from '../../../../core/services/credit.service';

const slot = (status = 'AVAILABLE') => ({
  id: 9,
  subjectId: 1,
  subjectName: 'Maths',
  startTime: '2099-01-01T10:00:00',
  endTime: '2099-01-01T11:30:00',
  status,
});

async function setup(status = 'AVAILABLE') {
  TestBed.configureTestingModule({
    imports: [SlotDetail],
    providers: [
      provideRouter([]),
      provideHttpClient(),
      provideHttpClientTesting(),
      { provide: ActivatedRoute, useValue: { paramMap: of(convertToParamMap({ id: '9' })) } },
    ],
  });
  const f = TestBed.createComponent(SlotDetail);
  const http = TestBed.inject(HttpTestingController);
  http.expectOne((r) => r.url.endsWith('/api/slots/9')).flush(slot(status));
  await f.whenStable();
  return { f, http, el: f.nativeElement as HTMLElement };
}

describe('SlotDetail', () => {
  it('formats durations', () => {
    expect(formatDuration('2099-01-01T10:00:00', '2099-01-01T11:30:00')).toBe('1 h 30 min');
    expect(formatDuration('2099-01-01T10:00:00', '2099-01-01T10:45:00')).toBe('45 min');
    expect(formatDuration('2099-01-01T10:00:00', '2099-01-01T10:00:00')).toBe('Unknown');
  });

  it('shows details and books, refreshing credits', async () => {
    const { f, http, el } = await setup();
    const refresh = vi
      .spyOn(TestBed.inject(CreditService), 'refreshBalance')
      .mockImplementation(() => undefined);
    expect(el.textContent).toContain('1 h 30 min');
    expect(el.textContent).toContain('Available');
    expect(el.textContent).toContain('uses no credit');
    expect(el.textContent).toContain('Spends 1 credit');
    el.querySelector<HTMLButtonElement>('.actions .btn--primary')!.click();
    const post = http.expectOne((r) => r.url.endsWith('/api/bookings/create'));
    expect(post.request.body).toEqual({ slotId: 9, type: 'DEMO' });
    post.flush({
      id: 1,
      slotId: 9,
      subjectName: 'Maths',
      startTime: slot().startTime,
      endTime: slot().endTime,
      type: 'DEMO',
      status: 'CONFIRMED',
      createdAt: '',
    });
    await f.whenStable();
    expect(refresh).toHaveBeenCalled();
    expect(el.querySelector('.success')?.textContent).toContain('Booked');
  });

  it('explains a taken slot and re-reads its status', async () => {
    const { f, http, el } = await setup();
    el.querySelector<HTMLButtonElement>('.actions .btn--primary')!.click();
    http
      .expectOne((r) => r.url.endsWith('/api/bookings/create'))
      .flush(
        { status: 400, message: 'This slot is no longer available' },
        { status: 400, statusText: 'Bad Request' },
      );
    http.expectOne((r) => r.url.endsWith('/api/slots/9')).flush(slot('BOOKED'));
    await f.whenStable();
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('just taken');
    expect(el.querySelector('app-booking-panel')).toBeNull();
    expect(el.textContent).toContain('cannot be booked');
  });

  it('does not offer booking for a non-available slot', async () => {
    const { el } = await setup('BOOKED');
    expect(el.querySelector('app-booking-panel')).toBeNull();
    expect(el.textContent).toContain('cannot be booked');
    expect(el.querySelector('a[href="/student/slots?subjectId=1"]')).not.toBeNull();
  });
});
