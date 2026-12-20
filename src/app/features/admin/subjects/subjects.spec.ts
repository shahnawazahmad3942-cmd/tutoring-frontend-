// Tests the admin Subjects page: active/inactive list, create payload, confirm-before-deactivate.
import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AdminSubjects } from './subjects';

const list = [
  { id: 1, name: 'Maths', description: 'Algebra', active: true },
  { id: 2, name: 'Latin', description: null, active: false },
];

async function setup() {
  TestBed.configureTestingModule({
    imports: [AdminSubjects],
    providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
  });
  const f = TestBed.createComponent(AdminSubjects);
  const http = TestBed.inject(HttpTestingController);
  http.expectOne((r) => r.url.endsWith('/api/subjects/all')).flush(list);
  await f.whenStable();
  return { f, http, el: f.nativeElement as HTMLElement };
}

describe('AdminSubjects', () => {
  it('shows active and inactive subjects with indicators', async () => {
    const { el } = await setup();
    const text = el.textContent!;
    expect(text).toContain('Active');
    expect(text).toContain('Inactive');
    expect(el.querySelectorAll('li.row').length).toBe(2);
  });

  it('validates then creates a subject', async () => {
    const { f, http, el } = await setup();
    el.querySelector<HTMLButtonElement>('.page-header .btn')!.click();
    await f.whenStable();
    el.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit'));
    await f.whenStable();
    expect(el.textContent).toContain('Name is required');
    http.expectNone((r) => r.url.endsWith('/api/subjects/create'));

    const input = el.querySelector<HTMLInputElement>('#name')!;
    input.value = '  Physics ';
    input.dispatchEvent(new Event('input'));
    el.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit'));
    const post = http.expectOne((r) => r.url.endsWith('/api/subjects/create'));
    expect(post.request.body).toEqual({ name: 'Physics', description: null });
    post.flush({ id: 3, name: 'Physics', description: null, active: true });
    http.expectOne((r) => r.url.endsWith('/api/subjects/all')).flush(list);
  });

  it('asks for confirmation before deactivating', async () => {
    const { f, http, el } = await setup();
    el.querySelector<HTMLButtonElement>('li .btn--danger')!.click();
    await f.whenStable();
    http.expectNone((r) => r.method === 'DELETE');
    expect(el.textContent).toContain('Deactivate Maths?');
    el.querySelector<HTMLButtonElement>('.confirm .btn--danger')!.click();
    const del = http.expectOne((r) => r.method === 'DELETE' && r.url.endsWith('/api/subjects/1'));
    del.flush(null);
    http.expectOne((r) => r.url.endsWith('/api/subjects/all')).flush(list);
  });
});
