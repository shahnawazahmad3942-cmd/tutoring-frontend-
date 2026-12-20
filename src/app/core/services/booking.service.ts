// HTTP access to /api/bookings.
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../config/environment';
import { BookingRequest, BookingResponse } from '../models/domain.models';

@Injectable({ providedIn: 'root' })
export class BookingService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiBaseUrl}/api/bookings`;

  create(req: BookingRequest): Observable<BookingResponse> {
    return this.http.post<BookingResponse>(`${this.url}/create`, req);
  }
  /** The signed-in user's bookings. */
  listMine(): Observable<BookingResponse[]> {
    return this.http.get<BookingResponse[]>(this.url);
  }
  /** ADMIN only. */
  complete(id: number): Observable<BookingResponse> {
    return this.http.put<BookingResponse>(`${this.url}/${id}/complete`, {});
  }
}
