// Tests the Packages page: read-only cards, no purchase button.
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Packages } from './packages';

describe('Packages', () => {
  it('lists packages with no buy action', async () => {
    TestBed.configureTestingModule({
      imports: [Packages],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const f = TestBed.createComponent(Packages);
    TestBed.inject(HttpTestingController)
      .expectOne((r) => r.url.endsWith('/api/packages'))
      .flush([{ id: 1, name: 'Starter', description: null, price: 499, credits: 5, active: true }]);
    await f.whenStable();
    const el = f.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Starter');
    expect(el.textContent).toContain('5 credits');
    expect(el.textContent).toContain('coming soon');
    expect(el.querySelector('button')).toBeNull();
  });
});
