// Verifies the slot list sends all three mandatory query params.
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { SlotService } from './slot.service';
import { environment } from '../config/environment';

describe('SlotService', () => {
  it('sends subjectId, from and to', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const ctrl = TestBed.inject(HttpTestingController);
    TestBed.inject(SlotService)
      .listAvailable({ subjectId: 3, from: '2026-10-02T00:00:00', to: '2026-10-09T00:00:00' })
      .subscribe();
    const req = ctrl.expectOne((r) => r.url === `${environment.apiBaseUrl}/api/slots`);
    expect(req.request.params.get('subjectId')).toBe('3');
    expect(req.request.params.get('from')).toBe('2026-10-02T00:00:00');
    expect(req.request.params.get('to')).toBe('2026-10-09T00:00:00');
  });
});
