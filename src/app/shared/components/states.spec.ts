// Verifies the shared presentational components render and emit.
import { TestBed } from '@angular/core/testing';
import { EmptyState } from './empty-state/empty-state';
import { ErrorState } from './error-state/error-state';
import { LoadingState } from './loading-state/loading-state';

describe('shared states', () => {
  it('loading renders the requested skeleton rows', async () => {
    const f = TestBed.createComponent(LoadingState);
    f.componentRef.setInput('lines', 4);
    await f.whenStable();
    expect(f.nativeElement.querySelectorAll('.skeleton').length).toBe(4);
  });

  it('empty emits its action', async () => {
    const f = TestBed.createComponent(EmptyState);
    f.componentRef.setInput('actionLabel', 'Add');
    let fired = 0;
    f.componentInstance.action.subscribe(() => fired++);
    await f.whenStable();
    f.nativeElement.querySelector('button').click();
    expect(fired).toBe(1);
  });

  it('error emits retry', async () => {
    const f = TestBed.createComponent(ErrorState);
    let fired = 0;
    f.componentInstance.retry.subscribe(() => fired++);
    await f.whenStable();
    f.nativeElement.querySelector('button').click();
    expect(fired).toBe(1);
  });
});
