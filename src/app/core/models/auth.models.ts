// TypeScript mirrors of the backend auth DTOs (LoginRequest, RegisterRequest, AuthResponse, ErrorResponse, Role).
export type Role = 'STUDENT' | 'ADMIN';

/** Mirrors LoginRequest: both fields @NotBlank. */
export interface LoginRequest {
  email: string;
  password: string;
}

/** Mirrors RegisterRequest: name <=255, email valid <=255, password 8..72. */
export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

/** Mirrors AuthResponse. */
export interface AuthResponse {
  token: string;
  userId: number;
  name: string;
  email: string;
  role: Role;
}

/** Mirrors ErrorResponse; fieldErrors is omitted by the server when null. */
export interface ErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
  fieldErrors?: Record<string, string>;
}

/** Validation limits taken from RegisterRequest. */
export const REGISTER_LIMITS = {
  nameMax: 255,
  emailMax: 255,
  passwordMin: 8,
  passwordMax: 72,
} as const;
