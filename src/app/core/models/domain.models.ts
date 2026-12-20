// TypeScript mirrors of the backend subject/slot/booking/credit/package DTOs and enums. LocalDateTime fields are ISO strings without timezone.
export type { Role } from './auth.models';

export type BookingType = 'DEMO' | 'ACTUAL';
export type BookingStatus = 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
export type SlotStatus = 'AVAILABLE' | 'BOOKED' | 'CANCELLED' | 'COMPLETED';
export type LedgerEntryType = 'PURCHASE' | 'HOLD' | 'REFUND' | 'CONSUME' | 'EXPIRY';

/** SubjectRequest: name @NotBlank <=255, description <=1000. */
export interface SubjectRequest {
  name: string;
  description?: string | null;
}
export interface SubjectResponse {
  id: number;
  name: string;
  description: string | null;
  active: boolean;
}

/** SlotRequest: startTime must be in the future; end must be after start (@ValidTimeRange). */
export interface SlotRequest {
  subjectId: number;
  startTime: string;
  endTime: string;
}
export interface SlotResponse {
  id: number;
  subjectId: number;
  subjectName: string;
  startTime: string;
  endTime: string;
  status: SlotStatus;
}
/** All three are mandatory on GET /api/slots; from/to are ISO local date-times (no 'Z'). */
export interface SlotQuery {
  subjectId: number;
  from: string;
  to: string;
}

export interface BookingRequest {
  slotId: number;
  type: BookingType;
}
export interface BookingResponse {
  id: number;
  slotId: number;
  subjectName: string;
  startTime: string;
  endTime: string;
  type: BookingType;
  status: BookingStatus;
  createdAt: string;
}

/** Balance only: the backend exposes no credit expiry. */
export interface CreditBalanceResponse {
  userId: number;
  balance: number;
}
export interface LedgerEntryResponse {
  id: number;
  delta: number;
  entryType: LedgerEntryType;
  transactionId: number | null;
  bookingId: number | null;
  createdAt: string;
}

/** CreditPackageRequest: name @NotBlank <=255, description <=1000, price >=0.01 (8,2), credits >=1. */
export interface CreditPackageRequest {
  name: string;
  description?: string | null;
  price: number;
  credits: number;
}
export interface CreditPackageResponse {
  id: number;
  name: string;
  description: string | null;
  price: number;
  credits: number;
  active: boolean;
}

/** Formats a Date as the ISO local date-time Spring expects (no timezone suffix). */
export function toLocalDateTime(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}
