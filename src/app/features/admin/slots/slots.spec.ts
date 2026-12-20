// Tests the admin Slots page: initial prompt, mandatory filter params, validators, create payload, cancel confirm.
import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { FormControl, FormGroup } from '@angular/forms';
import { AdminSlots, endAfterStart, startInFuture } from './slots';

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
    imports: [AdminSlots],
    providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
  });
  const f = TestBed.createComponent(AdminSlots);
  const http = TestBed.inject(HttpTestingController);
  http
    .expectOne((r) => r.url.endsWith('/api/subjects/all'))
    .flush([
      { id: 1, name: 'Maths', description: null, active: true },
      { id: 2, name: 'Latin', description: null, active: false },
    ]);
  await f.whenStable();
  return { f, http, el: f.nativeElement as HTMLElement };
}

async function search(ctx: Awaited<ReturnType<typeof setup>>) {
  const sel = ctx.el.querySelector<HTMLSelectElement>('#fSubject')!;
  sel.selectedIndex = 1;
  sel.dispatchEvent(new Event('change'));
  ctx.el.querySelector<HTMLFormElement>('form.grid--filters')!.dispatchEvent(new Event('submit'));
  const req = ctx.http.expectOne((r) => r.url.endsWith('/api/slots'));
  req.flush([slot]);
  await ctx.f.whenStable();
  return req.request.params;
}

describe('AdminSlots', () => {
  it('starts with a prompt and calls nothing until filters are submitted', async () => {
    const { el, http } = await setup();
    expect(el.textContent).toContain('Pick a subject and date range');
    http.expectNone((r) => r.url.endsWith('/api/slots'));
  });

  it('refuses to search without a subject', async () => {
    const { el, http, f } = await setup();
    el.querySelector<HTMLFormElement>('form.grid--filters')!.dispatchEvent(new Event('submit'));
    await f.whenStable();
    http.expectNone((r) => r.url.endsWith('/api/slots'));
    expect(el.textContent).toContain('Please choose a subject');
  });

  it('sends timezone-free params and lists slots', async () => {
    const ctx = await setup();
    const params = await search(ctx);
    expect(params.get('subjectId')).toBe('1');
    expect(params.get('from')).toMatch(/^\d{4}-\d{2}-\d{2}T00:00:00$/);
    expect(params.get('to')).toMatch(/T23:59:59$/);
    expect(ctx.el.querySelectorAll('li.row').length).toBe(1);
  });

  it('mirrors @Future and @ValidTimeRange', () => {
    expect(startInFuture(new FormControl('2000-01-01T10:00'))).toEqual({ past: true });
    expect(startInFuture(new FormControl('2099-01-01T10:00'))).toBeNull();
    const g = (s: string, e: string) =>
      new FormGroup({ startTime: new FormControl(s), endTime: new FormControl(e) });
    expect(endAfterStart(g('2099-01-01T10:00', '2099-01-01T10:00'))).toEqual({ range: true });
    expect(endAfterStart(g('2099-01-01T10:00', '2099-01-01T11:00'))).toBeNull();
  });

  it('creates a slot with timezone-free times', async () => {
    const ctx = await setup();
    await search(ctx);
    ctx.el.querySelector<HTMLButtonElement>('.page-header .btn')!.click();
    await ctx.f.whenStable();
    const set = (sel: string, v: string) => {
      const i = ctx.el.querySelector<HTMLInputElement>(sel)!;
      i.value = v;
      i.dispatchEvent(new Event('input'));
    };
    set('#startTime', '2099-03-01T10:00');
    set('#endTime', '2099-03-01T11:30');
    ctx.el.querySelector<HTMLFormElement>('form.panel')!.dispatchEvent(new Event('submit'));
    const post = ctx.http.expectOne((r) => r.url.endsWith('/api/slots/create'));
    expect(post.request.body).toEqual({
      subjectId: 1,
      startTime: '2099-03-01T10:00:00',
      endTime: '2099-03-01T11:30:00',
    });
    post.flush(slot);
    ctx.http.expectOne((r) => r.url.endsWith('/api/slots')).flush([slot]);
  });

  it('confirms before cancelling and removes the slot', async () => {
    const ctx = await setup();
    await search(ctx);
    ctx.el.querySelector<HTMLButtonElement>('li .btn--danger')!.click();
    await ctx.f.whenStable();
    ctx.http.expectNone((r) => r.method === 'DELETE');
    ctx.el.querySelector<HTMLButtonElement>('.confirm .btn--danger')!.click();
    ctx.http.expectOne((r) => r.method === 'DELETE' && r.url.endsWith('/api/slots/9')).flush(null);
    await ctx.f.whenStable();
    expect(ctx.el.querySelectorAll('li.row').length).toBe(0);
  });
});
