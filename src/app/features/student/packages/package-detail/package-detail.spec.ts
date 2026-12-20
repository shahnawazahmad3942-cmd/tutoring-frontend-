// Tests PackageDetail: INR price, inert buy button with pending panel, 404 handling.
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { PackageDetail } from './package-detail';

function setup(id = '3') {
  TestBed.configureTestingModule({
    imports: [PackageDetail],
    providers: [
      provideRouter([]),
      provideHttpClient(),
      provideHttpClientTesting(),
      { provide: ActivatedRoute, useValue: { paramMap: of(convertToParamMap({ id })) } },
    ],
  });
  const f = TestBed.createComponent(PackageDetail);
  return { f, http: TestBed.inject(HttpTestingController), el: f.nativeElement as HTMLElement };
}

describe('PackageDetail', () => {
  it('shows the package with a disabled buy button and the pending note', async () => {
    const { f, http, el } = setup();
    http
      .expectOne((r) => r.url.endsWith('/api/packages/3'))
      .flush({
        id: 3,
        name: 'Starter',
        description: 'Good start',
        price: 499,
        credits: 5,
        active: true,
      });
    await f.whenStable();
    expect(el.textContent).toContain('Starter');
    expect(el.textContent).toContain('5 credits');
    expect(el.textContent).toContain('₹499');
    expect(el.querySelector<HTMLButtonElement>('.actions button')!.disabled).toBe(true);
    expect(el.querySelector('app-pending-backend')).not.toBeNull();
  });

  it('shows not-found on 404', async () => {
    const { f, http, el } = setup('99');
    http
      .expectOne((r) => r.url.endsWith('/api/packages/99'))
      .flush({ status: 404, message: 'nope' }, { status: 404, statusText: 'NF' });
    await f.whenStable();
    expect(el.textContent).toContain('Package not found');
  });
});
