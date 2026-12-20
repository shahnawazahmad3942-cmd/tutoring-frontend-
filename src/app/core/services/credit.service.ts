// HTTP access to /api/credits plus a shared balance signal the app header displays. No expiry exists in the API.
import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../config/environment';
import { CreditBalanceResponse, LedgerEntryResponse } from '../models/domain.models';

@Injectable({ providedIn: 'root' })
export class CreditService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiBaseUrl}/api/credits`;

  private readonly _balance = signal<number | null>(null);
  /** Latest known balance; null until loaded or after sign-out. */
  readonly balance = this._balance.asReadonly();

  getBalance(): Observable<CreditBalanceResponse> {
    return this.http
      .get<CreditBalanceResponse>(`${this.url}/balance`)
      .pipe(tap((r) => this._balance.set(r.balance)));
  }
  getHistory(): Observable<LedgerEntryResponse[]> {
    return this.http.get<LedgerEntryResponse[]>(`${this.url}/history`);
  }
  /** Re-fetch the balance for the header; call after booking or any credit change. Failures leave the old value. */
  refreshBalance(): void {
    this.getBalance().subscribe({ error: () => undefined });
  }
  clear(): void {
    this._balance.set(null);
  }
}
