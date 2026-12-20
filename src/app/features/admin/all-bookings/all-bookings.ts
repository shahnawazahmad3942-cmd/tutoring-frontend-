// Admin all-bookings page: full table and filter UI, inert until an admin list endpoint exists (GET /api/bookings is caller-only).
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SubjectService } from '../../../core/services/subject.service';
import { SubjectResponse } from '../../../core/models/domain.models';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { PendingBackend } from '../../../shared/components/pending-backend/pending-backend';
import { statusBadge } from '../bookings/bookings';

@Component({
  selector: 'app-admin-all-bookings',
  imports: [ReactiveFormsModule, RouterLink, PageHeader, PendingBackend],
  templateUrl: './all-bookings.html',
  styleUrl: '../admin-common.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminAllBookings {
  private readonly subjectsApi = inject(SubjectService);

  /** Flip to true once the proposed endpoint exists and is wired. */
  protected readonly backendReady = signal(false);
  protected readonly subjects = signal<SubjectResponse[]>([]);
  protected readonly badge = statusBadge;
  protected readonly statuses = ['CONFIRMED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'] as const;
  protected readonly columns = [
    'Student',
    'Subject',
    'Slot time',
    'Type',
    'Status',
    'Booked at',
    'Actions',
  ];

  protected readonly filters = new FormGroup({
    status: new FormControl<string>('', { nonNullable: true }),
    subjectId: new FormControl<string>('', { nonNullable: true }),
    from: new FormControl<string>('', { nonNullable: true }),
    to: new FormControl<string>('', { nonNullable: true }),
  });

  constructor() {
    // Real endpoint, used only to populate the subject filter. A failure just leaves the filter empty.
    this.subjectsApi.listAll().subscribe({ next: (s) => this.subjects.set(s), error: () => {} });
  }

  protected reset(): void {
    this.filters.reset();
  }
}
