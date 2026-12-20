// Student subject browser: card grid of active subjects, each linking to its detail page.
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SubjectService } from '../../../core/services/subject.service';
import { SubjectResponse } from '../../../core/models/domain.models';
import { toApiError } from '../../../core/models/api-error';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { ErrorState } from '../../../shared/components/error-state/error-state';
import { LoadingState } from '../../../shared/components/loading-state/loading-state';
import { PageHeader } from '../../../shared/components/page-header/page-header';

@Component({
  selector: 'app-subjects',
  imports: [RouterLink, EmptyState, ErrorState, LoadingState, PageHeader],
  templateUrl: './subjects.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Subjects {
  private readonly subjects = inject(SubjectService);
  protected readonly items = signal<SubjectResponse[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.subjects.listActive().subscribe({
      next: (list) => {
        this.items.set(list);
        this.loading.set(false);
      },
      error: (e) => {
        this.error.set(toApiError(e).message);
        this.loading.set(false);
      },
    });
  }
}
