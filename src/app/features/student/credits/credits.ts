// Credit statement: current balance plus the append-only ledger (newest first). Read-only; balance is derived.
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { CreditService } from '../../../core/services/credit.service';
import { LedgerEntryResponse } from '../../../core/models/domain.models';
import { toApiError } from '../../../core/models/api-error';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { ErrorState } from '../../../shared/components/error-state/error-state';
import { LoadingState } from '../../../shared/components/loading-state/loading-state';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { PendingBackend } from '../../../shared/components/pending-backend/pending-backend';

const ENTRY_LABEL: Record<string, string> = {
  PURCHASE: 'Purchase',
  HOLD: 'Booking hold',
  REFUND: 'Refund',
  CONSUME: 'Session used',
  EXPIRY: 'Expired',
};

@Component({
  selector: 'app-credits',
  imports: [DatePipe, RouterLink, EmptyState, ErrorState, LoadingState, PageHeader, PendingBackend],
  templateUrl: './credits.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Credits {
  private readonly credits = inject(CreditService);
  protected readonly balance = signal<number | null>(null);
  protected readonly entries = signal<LedgerEntryResponse[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);

  constructor() {
    this.load();
  }

  protected label(type: string): string {
    return ENTRY_LABEL[type] ?? type;
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(null);
    forkJoin({ bal: this.credits.getBalance(), history: this.credits.getHistory() }).subscribe({
      next: ({ bal, history }) => {
        this.balance.set(bal.balance);
        this.entries.set([...history].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
        this.loading.set(false);
      },
      error: (e) => {
        this.error.set(toApiError(e).message);
        this.loading.set(false);
      },
    });
  }
}
