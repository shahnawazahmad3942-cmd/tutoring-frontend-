// HTTP access to /api/subjects.
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../config/environment';
import { SubjectRequest, SubjectResponse } from '../models/domain.models';

@Injectable({ providedIn: 'root' })
export class SubjectService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiBaseUrl}/api/subjects`;

  /** Public: active subjects. */
  listActive(): Observable<SubjectResponse[]> {
    return this.http.get<SubjectResponse[]>(this.url);
  }
  /** ADMIN: includes inactive. */
  listAll(): Observable<SubjectResponse[]> {
    return this.http.get<SubjectResponse[]>(`${this.url}/all`);
  }
  getById(id: number): Observable<SubjectResponse> {
    return this.http.get<SubjectResponse>(`${this.url}/${id}`);
  }
  create(req: SubjectRequest): Observable<SubjectResponse> {
    return this.http.post<SubjectResponse>(`${this.url}/create`, req);
  }
  update(id: number, req: SubjectRequest): Observable<SubjectResponse> {
    return this.http.put<SubjectResponse>(`${this.url}/${id}`, req);
  }
  /** DELETE deactivates (soft delete). */
  deactivate(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
