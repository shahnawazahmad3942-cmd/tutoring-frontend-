// Tests the Slots page: initial prompt, search params, booking success and the slot-taken error.
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Slots, bookingErrorMessage } from './slots';
import { CreditService } from '../../../core/services/credit.service';

const slot = {
  id: 9,
  subjectId: 1,
  subjectName: 'Maths',
  startTime: '2099-01-01T10:00:00',
  endTime: '2099-01-01T11:00:00',
  status: 'AVAILABLE',
};

async function setup() {
  TestBed.configureTestingModule({
    imports: [Slots],
    providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
  });
  const f = TestBed.createComponent(Slots);
  const http = TestBed.inject(HttpTestingController);
  http
    .expectOne((r) => r.url.endsWith('/api/subjects'))
    .flush([{ id: 1, name: 'Maths', description: null, active: true }]);
  await f.whenStable();
  return { f, http, el: f.nativeElement as HTMLElement };
}

async function searchAndPick(ctx: Awaited<ReturnType<typeof setup>>) {
  const select = ctx.el.querySelector<HTMLSelectElement>('#subject')!;
  select.value = '1';
  select.dispatchEvent(new Event('change'));
  ctx.el.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit'));
  const req = ctx.http.expectOne((r) => r.url.endsWith('/api/slots'));
  ctx.f.detectChanges();
  req.flush([slot]);
  await ctx.f.whenStable();
  return req.request.params;
}

describe('Slots', () => {
  it('starts with a prompt, not an error', async () => {
    const { el } = await setup();
    expect(el.textContent).toContain('Pick a subject and date range');
    expect(el.querySelector('[role="alert"]')).toBeNull();
  });

  it('sends timezone-free from/to and books a demo, refreshing credits', async () => {
    const ctx = await setup();
    const refresh = vi
      .spyOn(TestBed.inject(CreditService), 'refreshBalance')
      .mockImplementation(() => undefined);
    const params = await searchAndPick(ctx);
    expect(params.get('subjectId')).toBe('1');
    expect(params.get('from')).toMatch(/^\d{4}-\d{2}-\d{2}T00:00:00$/);
    expect(params.get('to')).toMatch(/T23:59:59$/);

    ctx.el.querySelector<HTMLButtonElement>('li button.btn--primary')!.click();
    await ctx.f.whenStable();
    expect(ctx.el.textContent).toContain('uses no credit');
    expect(ctx.el.textContent).toContain('Spends 1 credit');
    ctx.el.querySelector<HTMLButtonElement>('.actions .btn--primary')!.click();
    const post = ctx.http.expectOne((r) => r.url.endsWith('/api/bookings/create'));
    expect(post.request.body).toEqual({ slotId: 9, type: 'DEMO' });
    post.flush({
      id: 1,
      slotId: 9,
      subjectName: 'Maths',
      startTime: slot.startTime,
      endTime: slot.endTime,
      type: 'DEMO',
      status: 'CONFIRMED',
      createdAt: '',
    });
    await ctx.f.whenStable();
    expect(refresh).toHaveBeenCalled();
    expect(ctx.el.querySelector('.success')?.textContent).toContain('Booked');
  });

  it('shows an actionable message when the slot was taken', async () => {
    const ctx = await setup();
    await searchAndPick(ctx);
    ctx.el.querySelector<HTMLButtonElement>('li button.btn--primary')!.click();
    await ctx.f.whenStable();
    ctx.el.querySelector<HTMLButtonElement>('.actions .btn--primary')!.click();
    ctx.http
      .expectOne((r) => r.url.endsWith('/api/bookings/create'))
      .flush(
        { status: 400, message: 'This slot is no longer available' },
        { status: 400, statusText: 'Bad Request' },
      );
    await ctx.f.whenStable();
    expect(ctx.el.querySelector('[role="alert"]')?.textContent).toContain('just taken');
    expect(ctx.el.querySelectorAll('li.row').length).toBe(0);
  });

  it('maps insufficient credits and passes other messages through', () => {
    expect(
      bookingErrorMessage({ status: 400, message: 'Insufficient credits', fieldErrors: {} }).text,
    ).toContain('enough credits');
    expect(
      bookingErrorMessage({
        status: 400,
        message: 'You have already used your demo booking',
        fieldErrors: {},
      }).text,
    ).toBe('You have already used your demo booking');
  });
});
