// Package detail: name, description, credits and INR price; the buy action is inert because checkout is not wired up.
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CurrencyPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CreditPackageService } from '../../../../core/services/credit-package.service';
import { CreditPackageResponse } from '../../../../core/models/domain.models';
import { toApiError } from '../../../../core/models/api-error';
import { ErrorState } from '../../../../shared/components/error-state/error-state';
import { LoadingState } from '../../../../shared/components/loading-state/loading-state';
import { PageHeader } from '../../../../shared/components/page-header/page-header';
import { PendingBackend } from '../../../../shared/components/pending-backend/pending-backend';

@Component({
  selector: 'app-package-detail',
  imports: [CurrencyPipe, RouterLink, ErrorState, LoadingState, PageHeader, PendingBackend],
  templateUrl: './package-detail.html',
  styleUrl: '../../student-common.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PackageDetail {
  private readonly api = inject(CreditPackageService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly pkg = signal<CreditPackageResponse | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly notFound = signal(false);
  /** Checkout is not wired into the frontend yet; flip when Razorpay checkout is built. */
  protected readonly backendReady = signal(false);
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
      next: (p) => {
        this.pkg.set(p);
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
