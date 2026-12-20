// Dumb error state: message plus a retry button that emits to the parent.
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-error-state',
  template: `
    <div class="state state--error" role="alert">
      <span class="state__icon" aria-hidden="true">!</span>
      <h2 class="state__title">{{ title() }}</h2>
      <p class="state__text">{{ message() }}</p>
      <button type="button" class="btn btn--ghost" (click)="retry.emit()">
        {{ retryLabel() }}
      </button>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ErrorState {
  readonly title = input('Something went wrong');
  readonly message = input('Please try again.');
  readonly retryLabel = input('Try again');
  readonly retry = output<void>();
}
