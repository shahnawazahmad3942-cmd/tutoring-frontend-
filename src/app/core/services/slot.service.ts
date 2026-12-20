// HTTP access to /api/slots; the list call requires subject and date range (no "all slots" endpoint).
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../config/environment';
import { SlotQuery, SlotRequest, SlotResponse } from '../models/domain.models';

@Injectable({ providedIn: 'root' })
export class SlotService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiBaseUrl}/api/slots`;

  /** subjectId, from and to are all mandatory on the backend, so the type requires them. */
  listAvailable(query: SlotQuery): Observable<SlotResponse[]> {
    const params = new HttpParams()
      .set('subjectId', query.subjectId)
      .set('from', query.from)
      .set('to', query.to);
    return this.http.get<SlotResponse[]>(this.url, { params });
  }
  getById(id: number): Observable<SlotResponse> {
    return this.http.get<SlotResponse>(`${this.url}/${id}`);
  }
  create(req: SlotRequest): Observable<SlotResponse> {
    return this.http.post<SlotResponse>(`${this.url}/create`, req);
  }
  update(id: number, req: SlotRequest): Observable<SlotResponse> {
    return this.http.put<SlotResponse>(`${this.url}/${id}`, req);
  }
  /** DELETE cancels the slot. */
  cancel(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
