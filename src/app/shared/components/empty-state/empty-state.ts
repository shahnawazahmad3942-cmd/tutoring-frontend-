// Dumb empty state: icon glyph, message and an optional action button.
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  template: `
    <div class="state">
      <span class="state__icon" aria-hidden="true">{{ icon() }}</span>
      <h2 class="state__title">{{ title() }}</h2>
      @if (message()) {
        <p class="state__text">{{ message() }}</p>
      }
      @if (actionLabel()) {
        <button type="button" class="btn btn--ghost" (click)="action.emit()">
          {{ actionLabel() }}
        </button>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyState {
  readonly icon = input('∅');
  readonly title = input('Nothing here yet');
  readonly message = input('');
  readonly actionLabel = input('');
  readonly action = output<void>();
}
