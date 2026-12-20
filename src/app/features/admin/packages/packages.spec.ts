// Tests the admin Packages page: list with INR prices, client-side constraints, create payload, deactivate confirm.
import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { FormControl } from '@angular/forms';
import { AdminPackages, maxTwoDecimals, wholeNumber } from './packages';

const list = [
  { id: 1, name: 'Starter', description: null, price: 499, credits: 5, active: true },
  { id: 2, name: 'Old', description: 'x', price: 99.5, credits: 1, active: false },
];

async function setup() {
  TestBed.configureTestingModule({
    imports: [AdminPackages],
    providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
  });
  const f = TestBed.createComponent(AdminPackages);
  const http = TestBed.inject(HttpTestingController);
  http.expectOne((r) => r.url.endsWith('/api/packages/all')).flush(list);
  await f.whenStable();
  return { f, http, el: f.nativeElement as HTMLElement };
}

function type(el: HTMLElement, sel: string, value: string) {
  const i = el.querySelector<HTMLInputElement>(sel)!;
  i.value = value;
  i.dispatchEvent(new Event('input'));
}

describe('AdminPackages', () => {
  it('lists active and inactive packages with INR prices', async () => {
    const { el } = await setup();
    expect(el.querySelectorAll('li.row').length).toBe(2);
    expect(el.textContent).toContain('₹499.00');
    expect(el.textContent).toContain('Inactive');
  });

  it('mirrors price and credits constraints', () => {
    expect(maxTwoDecimals(new FormControl(1.234))).toEqual({ decimals: true });
    expect(maxTwoDecimals(new FormControl(1.23))).toBeNull();
    expect(wholeNumber(new FormControl(1.5))).toEqual({ whole: true });
    expect(wholeNumber(new FormControl(2))).toBeNull();
  });

  it('blocks invalid input and posts a valid package', async () => {
    const { f, http, el } = await setup();
    el.querySelector<HTMLButtonElement>('.page-header .btn')!.click();
    await f.whenStable();
    type(el, '#name', 'Pro');
    type(el, '#price', '0');
    type(el, '#credits', '10');
    el.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit'));
    await f.whenStable();
    expect(el.textContent).toContain('Price must be at least 0.01');
    http.expectNone((r) => r.url.endsWith('/api/packages/create'));

    type(el, '#price', '1999.5');
    el.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit'));
    const post = http.expectOne((r) => r.url.endsWith('/api/packages/create'));
    expect(post.request.body).toEqual({
      name: 'Pro',
      description: null,
      price: 1999.5,
      credits: 10,
    });
    post.flush(list[0]);
    http.expectOne((r) => r.url.endsWith('/api/packages/all')).flush(list);
  });

  it('confirms before deactivating', async () => {
    const { f, http, el } = await setup();
    el.querySelector<HTMLButtonElement>('li .btn--danger')!.click();
    await f.whenStable();
    http.expectNone((r) => r.method === 'DELETE');
    el.querySelector<HTMLButtonElement>('.confirm .btn--danger')!.click();
    http.expectOne((r) => r.method === 'DELETE' && r.url.endsWith('/api/packages/1')).flush(null);
    http.expectOne((r) => r.url.endsWith('/api/packages/all')).flush(list);
  });
});
