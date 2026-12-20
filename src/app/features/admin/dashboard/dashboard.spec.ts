// Tests the admin dashboard: real counts, quick-action links, pending stats panel, empty and error states.
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AdminDashboard, countActive } from './dashboard';

function setup() {
  TestBed.configureTestingModule({
    imports: [AdminDashboard],
    providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
  });
  const f = TestBed.createComponent(AdminDashboard);
  const http = TestBed.inject(HttpTestingController);
  return { f, http, el: f.nativeElement as HTMLElement };
}

describe('AdminDashboard', () => {
  it('counts active vs total', () => {
    expect(countActive([{ active: true }, { active: false }, { active: true }])).toEqual({
      total: 3,
      active: 2,
    });
  });

  it('shows real counts, links and a pending stats panel', async () => {
    const { f, http, el } = setup();
    http
      .expectOne((r) => r.url.endsWith('/api/subjects/all'))
      .flush([{ id: 1, name: 'A', description: null, active: true }]);
    http
      .expectOne((r) => r.url.endsWith('/api/packages/all'))
      .flush([
        { id: 1, name: 'P', description: null, price: 1, credits: 1, active: true },
        { id: 2, name: 'Q', description: null, price: 1, credits: 1, active: false },
      ]);
    await f.whenStable();
    expect(el.querySelector('[data-testid="subjects"]')?.textContent).toContain('1 active');
    expect(el.querySelector('[data-testid="packages"]')?.textContent).toContain('1 active');
    expect(el.querySelector('a[href="/admin/all-bookings"]')).not.toBeNull();
    expect(el.querySelector('a[href="/admin/users"]')).not.toBeNull();
    expect(el.textContent).toContain('/api/admin/stats');
  });

  it('shows the empty hint when nothing exists', async () => {
    const { f, http, el } = setup();
    http.expectOne((r) => r.url.endsWith('/api/subjects/all')).flush([]);
    http.expectOne((r) => r.url.endsWith('/api/packages/all')).flush([]);
    await f.whenStable();
    expect(el.querySelector('[data-testid="empty"]')).not.toBeNull();
  });

  it('shows an error state when a request fails', async () => {
    const { f, http, el } = setup();
    http
      .expectOne((r) => r.url.endsWith('/api/subjects/all'))
      .flush({ status: 500, message: 'Boom' }, { status: 500, statusText: 'Err' });
    await f.whenStable();
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('Boom');
  });
});
