// Tests the change-password form validation and that it never calls the API.
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ChangePassword } from './change-password';

describe('ChangePassword', () => {
  function setup() {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const f = TestBed.createComponent(ChangePassword);
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;
    const set = (id: string, v: string) => {
      const i = el.querySelector<HTMLInputElement>(id)!;
      i.value = v;
      i.dispatchEvent(new Event('input'));
      i.dispatchEvent(new Event('blur'));
    };
    return { f, el, set };
  }

  it('labels every input, shows the pending panel and disables submit', () => {
    const { el } = setup();
    for (const id of ['cp-current', 'cp-new', 'cp-confirm']) {
      expect(el.querySelector(`label[for="${id}"]`)).not.toBeNull();
    }
    expect(el.querySelector('app-pending-backend')?.textContent).toContain(
      'PUT /api/auth/password',
    );
    expect(el.querySelector<HTMLButtonElement>('button[type=submit]')!.disabled).toBe(true);
  });

  it('validates length, mismatch and same-as-current', () => {
    const { f, el, set } = setup();
    set('#cp-current', 'oldpassword');
    set('#cp-new', 'short');
    set('#cp-confirm', 'other');
    f.detectChanges();
    expect(el.textContent).toContain('at least 8');
    expect(el.textContent).toContain('Passwords do not match');
    set('#cp-new', 'oldpassword');
    set('#cp-confirm', 'oldpassword');
    f.detectChanges();
    expect(el.textContent).toContain('must differ');
    set('#cp-new', 'x'.repeat(73));
    f.detectChanges();
    expect(el.textContent).toContain('at most 72');
  });

  it('is valid with good input and sends no request', () => {
    const { f, set } = setup();
    set('#cp-current', 'oldpassword');
    set('#cp-new', 'newpassword1');
    set('#cp-confirm', 'newpassword1');
    f.detectChanges();
    expect(f.componentInstance['form'].valid).toBe(true);
    f.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    TestBed.inject(HttpTestingController).verify();
  });
});
