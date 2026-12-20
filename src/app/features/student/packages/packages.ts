// Read-only list of active credit packages; purchasing is intentionally not available yet.
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CreditPackageService } from '../../../core/services/credit-package.service';
import { CreditPackageResponse } from '../../../core/models/domain.models';
import { toApiError } from '../../../core/models/api-error';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { ErrorState } from '../../../shared/components/error-state/error-state';
import { LoadingState } from '../../../shared/components/loading-state/loading-state';
import { PageHeader } from '../../../shared/components/page-header/page-header';

@Component({
  selector: 'app-packages',
  imports: [CurrencyPipe, RouterLink, EmptyState, ErrorState, LoadingState, PageHeader],
  templateUrl: './packages.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Packages {
  private readonly packages = inject(CreditPackageService);
  protected readonly items = signal<CreditPackageResponse[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.packages.listActive().subscribe({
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
