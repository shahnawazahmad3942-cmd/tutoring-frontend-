// Subject detail: name, description, status and a CTA into the slot finder pre-filtered to this subject.
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SubjectService } from '../../../../core/services/subject.service';
import { SubjectResponse } from '../../../../core/models/domain.models';
import { toApiError } from '../../../../core/models/api-error';
import { ErrorState } from '../../../../shared/components/error-state/error-state';
import { LoadingState } from '../../../../shared/components/loading-state/loading-state';
import { PageHeader } from '../../../../shared/components/page-header/page-header';

@Component({
  selector: 'app-subject-detail',
  imports: [RouterLink, ErrorState, LoadingState, PageHeader],
  templateUrl: './subject-detail.html',
  styleUrl: '../../student-common.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SubjectDetail {
  private readonly api = inject(SubjectService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly subject = signal<SubjectResponse | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly notFound = signal(false);
  private id = NaN;

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((p) => {
      this.id = Number(p.get('id'));
      this.load();
    });
  }

  protected load(): void {
    this.error.set(null);
    this.notFound.set(false);
    if (!Number.isInteger(this.id) || this.id < 1) {
      this.loading.set(false);
      this.notFound.set(true);
      return;
    }
    this.loading.set(true);
    this.api.getById(this.id).subscribe({
      next: (s) => {
        this.subject.set(s);
        this.loading.set(false);
      },
      error: (e) => {
        const err = toApiError(e);
        this.notFound.set(err.status === 404);
        this.error.set(err.message);
        this.loading.set(false);
      },
    });
  }
}
