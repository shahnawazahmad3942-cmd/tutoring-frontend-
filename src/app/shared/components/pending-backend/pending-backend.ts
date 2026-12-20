// Dumb informational panel: tells the user a feature is waiting on a backend endpoint that does not exist yet.
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-pending-backend',
  template: `
    <section class="pending" role="status" [attr.aria-label]="title()">
      <span class="pending__icon" aria-hidden="true">i</span>
      <div class="pending__body">
        <h2 class="pending__title">{{ title() }}</h2>
        <p class="pending__text">{{ message() }}</p>
        @if (endpoint()) {
          <p class="pending__endpoint">
            <span class="pending__label">Waiting for endpoint</span>
            <code>{{ endpoint() }}</code>
          </p>
        }
      </div>
    </section>
  `,
  styleUrl: './pending-backend.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PendingBackend {
  /** Heading of the panel. */
  readonly title = input('Not available yet');
  /** One short sentence explaining what the user cannot do yet. */
  readonly message = input('This feature will work once the server supports it.');
  /** The missing endpoint, e.g. `PUT /api/auth/password`. Omit to hide the endpoint line. */
  readonly endpoint = input('');
}
