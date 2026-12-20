// Tests forgot-password validation and that submit is inert.
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ForgotPassword } from './forgot-password';

describe('ForgotPassword', () => {
  function setup() {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const f = TestBed.createComponent(ForgotPassword);
    f.detectChanges();
    return { f, el: f.nativeElement as HTMLElement };
  }

  it('has a labelled input, the pending panel, a disabled submit and a login link', () => {
    const { el } = setup();
    expect(el.querySelector('label[for="fp-email"]')).not.toBeNull();
    expect(el.querySelector('app-pending-backend')).not.toBeNull();
    expect(el.querySelector<HTMLButtonElement>('button[type=submit]')!.disabled).toBe(true);
    expect(el.querySelector('a[href="/login"]')).not.toBeNull();
  });

  it('validates email and makes no request', () => {
    const { f, el } = setup();
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    f.detectChanges();
    expect(el.textContent).toContain('Email is required');
    const i = el.querySelector<HTMLInputElement>('#fp-email')!;
    i.value = 'nope';
    i.dispatchEvent(new Event('input'));
    f.detectChanges();
    expect(el.textContent).toContain('valid email');
    TestBed.inject(HttpTestingController).verify();
  });
});
