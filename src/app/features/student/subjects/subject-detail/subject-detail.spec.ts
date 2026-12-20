// Tests SubjectDetail: content, slot-finder CTA, inactive subject and 404 handling.
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { SubjectDetail } from './subject-detail';

function setup(id: string) {
  TestBed.configureTestingModule({
    imports: [SubjectDetail],
    providers: [
      provideRouter([]),
      provideHttpClient(),
      provideHttpClientTesting(),
      { provide: ActivatedRoute, useValue: { paramMap: of(convertToParamMap({ id })) } },
    ],
  });
  const f = TestBed.createComponent(SubjectDetail);
  return { f, http: TestBed.inject(HttpTestingController), el: f.nativeElement as HTMLElement };
}

describe('SubjectDetail', () => {
  it('links the CTA to the slot finder pre-filtered', async () => {
    const { f, http, el } = setup('7');
    http
      .expectOne((r) => r.url.endsWith('/api/subjects/7'))
      .flush({ id: 7, name: 'Maths', description: 'Numbers', active: true });
    await f.whenStable();
    expect(el.textContent).toContain('Numbers');
    expect(el.querySelector('a.btn--primary')?.getAttribute('href')).toBe(
      '/student/slots?subjectId=7',
    );
  });

  it('hides the CTA for an inactive subject', async () => {
    const { f, http, el } = setup('7');
    http
      .expectOne((r) => r.url.endsWith('/api/subjects/7'))
      .flush({ id: 7, name: 'Maths', description: null, active: false });
    await f.whenStable();
    expect(el.querySelector('a.btn--primary')).toBeNull();
    expect(el.textContent).toContain('not currently open');
  });

  it('shows a clean not-found state on 404', async () => {
    const { f, http, el } = setup('99');
    http
      .expectOne((r) => r.url.endsWith('/api/subjects/99'))
      .flush({ status: 404, message: 'Subject not found' }, { status: 404, statusText: 'NF' });
    await f.whenStable();
    expect(el.textContent).toContain('Subject not found');
    expect(el.querySelector('a[href="/student/subjects"]')).not.toBeNull();
  });

  it('does not call the API for a non-numeric id', async () => {
    const { f, http, el } = setup('abc');
    await f.whenStable();
    http.expectNone(() => true);
    expect(el.textContent).toContain('Subject not found');
  });
});
