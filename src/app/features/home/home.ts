// Public landing page: hero, what the platform does, how credits work, CTAs to login/register.
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

interface Feature {
  title: string;
  text: string;
}
interface Step {
  title: string;
  text: string;
}

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  protected readonly auth = inject(AuthService);

  protected readonly features: Feature[] = [
    {
      title: 'Book real slots',
      text: 'Pick an open time with a tutor. Every slot can be booked by exactly one student.',
    },
    {
      title: 'Pay once, learn flexibly',
      text: 'Buy a credit package and spend credits as you book, no subscription needed.',
    },
    {
      title: 'Try before you commit',
      text: 'A limited number of demo sessions let you meet a tutor without spending credits.',
    },
  ];

  protected readonly steps: Step[] = [
    { title: 'Buy a package', text: 'Choose a credit package and pay securely online.' },
    { title: 'Spend credits to book', text: 'Each booked session uses credits from your balance.' },
    {
      title: 'Watch the expiry',
      text: 'Credits expire, so your balance and expiry date stay visible to you.',
    },
  ];

  protected logout(): void {
    this.auth.logout();
  }
}
