// HTTP access to /api/packages (read-only for students, CRUD for admins).
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../config/environment';
import { CreditPackageRequest, CreditPackageResponse } from '../models/domain.models';

@Injectable({ providedIn: 'root' })
export class CreditPackageService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiBaseUrl}/api/packages`;

  /** Public: active packages. */
  listActive(): Observable<CreditPackageResponse[]> {
    return this.http.get<CreditPackageResponse[]>(this.url);
  }
  /** ADMIN: includes inactive. */
  listAll(): Observable<CreditPackageResponse[]> {
    return this.http.get<CreditPackageResponse[]>(`${this.url}/all`);
  }
  getById(id: number): Observable<CreditPackageResponse> {
    return this.http.get<CreditPackageResponse>(`${this.url}/${id}`);
  }
  create(req: CreditPackageRequest): Observable<CreditPackageResponse> {
    return this.http.post<CreditPackageResponse>(`${this.url}/create`, req);
  }
  update(id: number, req: CreditPackageRequest): Observable<CreditPackageResponse> {
    return this.http.put<CreditPackageResponse>(`${this.url}/${id}`, req);
  }
  /** DELETE deactivates (soft delete). */
  deactivate(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
