// Tests the inert admin users page: headers, role filter, invite form validation, disabled actions, no HTTP.
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AdminUsers } from './users';

function setup() {
  TestBed.configureTestingModule({
    imports: [AdminUsers],
    providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
  });
  const f = TestBed.createComponent(AdminUsers);
  f.detectChanges();
  return { f, el: f.nativeElement as HTMLElement };
}

describe('AdminUsers', () => {
  it('renders headers, role filter, pending panel and disabled row actions', () => {
    const { el } = setup();
    const heads = Array.from(el.querySelectorAll('th')).map((t) => t.textContent?.trim());
    expect(heads).toEqual(['Name', 'Email', 'Role', 'Joined', 'Status', 'Actions']);
    expect(el.querySelector('#u-role-filter')?.textContent).toContain('ADMIN');
    expect(el.querySelector('#u-role-filter')?.textContent).toContain('STUDENT');
    expect(el.textContent).toContain('GET /api/admin/users');
    expect(el.textContent).toContain('PUT /api/admin/users/{id}/role');
    const rowBtns = el.querySelectorAll<HTMLButtonElement>('.rows button');
    expect(rowBtns.length).toBe(3);
    rowBtns.forEach((b) => expect(b.disabled).toBe(true));
    expect(TestBed.inject(HttpTestingController).match(() => true).length).toBe(0);
  });

  it('opens the invite form, validates it and keeps submit disabled', () => {
    const { f, el } = setup();
    el.querySelector<HTMLButtonElement>('button[aria-controls="invite-panel"]')!.click();
    f.detectChanges();
    el.querySelector<HTMLFormElement>('#invite-panel')!.dispatchEvent(new Event('submit'));
    f.detectChanges();
    expect(el.querySelectorAll('.field__error').length).toBe(2);
    expect(el.querySelector<HTMLButtonElement>('button[type="submit"]')?.disabled).toBe(true);
  });
});
