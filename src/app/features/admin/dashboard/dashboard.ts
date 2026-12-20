// Admin dashboard: real subject and package counts derived from list endpoints, plus quick actions. No aggregate endpoints exist.
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { SubjectService } from '../../../core/services/subject.service';
import { CreditPackageService } from '../../../core/services/credit-package.service';
import { toApiError } from '../../../core/models/api-error';
import { ErrorState } from '../../../shared/components/error-state/error-state';
import { LoadingState } from '../../../shared/components/loading-state/loading-state';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { PendingBackend } from '../../../shared/components/pending-backend/pending-backend';

export interface Counts {
  total: number;
  active: number;
}

/** Total vs active for any list of items with an `active` flag. */
export function countActive(list: { active: boolean }[]): Counts {
  return { total: list.length, active: list.filter((i) => i.active).length };
}

@Component({
  selector: 'app-admin-dashboard',
  imports: [RouterLink, ErrorState, LoadingState, PageHeader, PendingBackend],
  templateUrl: './dashboard.html',
  styleUrl: '../admin-common.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminDashboard {
  private readonly subjectsApi = inject(SubjectService);
  private readonly packagesApi = inject(CreditPackageService);

  protected readonly subjects = signal<Counts>({ total: 0, active: 0 });
  protected readonly packages = signal<Counts>({ total: 0, active: 0 });
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly isEmpty = computed(
    () => this.subjects().total === 0 && this.packages().total === 0,
  );

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(null);
    forkJoin({ s: this.subjectsApi.listAll(), p: this.packagesApi.listAll() }).subscribe({
      next: ({ s, p }) => {
        this.subjects.set(countActive(s));
        this.packages.set(countActive(p));
        this.loading.set(false);
      },
      error: (e) => {
        this.error.set(toApiError(e).message);
        this.loading.set(false);
      },
    });
  }
}
