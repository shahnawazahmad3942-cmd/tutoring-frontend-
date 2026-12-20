// Converts any thrown HTTP error into the ErrorResponse-derived shape the UI renders.
import { HttpErrorResponse } from '@angular/common/http';
import { ErrorResponse } from './auth.models';

export interface ApiError {
  status: number;
  message: string;
  fieldErrors: Record<string, string>;
}

export function toApiError(err: unknown): ApiError {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) {
      return {
        status: 0,
        message: 'Cannot reach the server. Check your connection and try again.',
        fieldErrors: {},
      };
    }
    const body = err.error as Partial<ErrorResponse> | null;
    if (body && typeof body === 'object' && typeof body.message === 'string') {
      return { status: err.status, message: body.message, fieldErrors: body.fieldErrors ?? {} };
    }
    return {
      status: err.status,
      message: 'Something went wrong. Please try again.',
      fieldErrors: {},
    };
  }
  return { status: -1, message: 'Something went wrong. Please try again.', fieldErrors: {} };
}
