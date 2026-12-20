// Tests the Subjects page: card links, empty and error states.
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Subjects } from './subjects';

describe('Subjects', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [Subjects],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }),
  );

  it('renders cards linking to the slot finder with subjectId', async () => {
    const f = TestBed.createComponent(Subjects);
    const http = TestBed.inject(HttpTestingController);
    http
      .expectOne((r) => r.url.endsWith('/api/subjects'))
      .flush([{ id: 7, name: 'Maths', description: 'Numbers', active: true }]);
    await f.whenStable();
    const a = (f.nativeElement as HTMLElement).querySelector('a.card')!;
    expect(a.textContent).toContain('Maths');
    expect(a.getAttribute('href')).toBe('/student/subjects/7');
  });

  it('shows empty and error states', async () => {
    const f = TestBed.createComponent(Subjects);
    const http = TestBed.inject(HttpTestingController);
    http.expectOne((r) => r.url.endsWith('/api/subjects')).flush([]);
    await f.whenStable();
    expect((f.nativeElement as HTMLElement).textContent).toContain('No subjects yet');

    const g = TestBed.createComponent(Subjects);
    http
      .expectOne((r) => r.url.endsWith('/api/subjects'))
      .flush({ message: 'boom' }, { status: 500, statusText: 'x' });
    await g.whenStable();
    expect((g.nativeElement as HTMLElement).textContent).toContain('boom');
  });
});
