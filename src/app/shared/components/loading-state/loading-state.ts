// Dumb loading placeholder: shimmering skeleton rows with an accessible status label.
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-loading-state',
  template: `
    <div class="state" role="status" aria-live="polite">
      <span class="visually-hidden">{{ label() }}</span>
      @for (r of rows(); track r) {
        <div class="skeleton" aria-hidden="true"></div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoadingState {
  readonly label = input('Loading');
  readonly lines = input(3);
  protected readonly rows = computed(() => Array.from({ length: this.lines() }, (_, i) => i));
}
