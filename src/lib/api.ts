import type { ApiErrorPayload } from '../types/domain';

const API_BASE_URL = (
  (typeof import.meta.env !== 'undefined' ? import.meta.env.VITE_API_URL : undefined) ||
    (import.meta.env?.PROD ? '/api' : 'http://localhost:3000/api')
).replace(/\/$/, '');

export class ApiError extends Error {
  status: number;
  code: string;
  details: unknown[];

  constructor(status: number, code: string, message: string, details: unknown[] = []) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export interface ApiFetchOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
}

export function extractApiError(err: unknown): { message: string; code?: string; status?: number } {
  if (err instanceof ApiError) {
    return {
      message: err.message,
      code: err.code,
      status: err.status,
    };
  }
  if (err instanceof TypeError) {
    return {
      message:
        'Tidak dapat terhubung ke server API. Pastikan sort-depot-backend berjalan dan konfigurasi VITE_API_URL benar.',
      code: 'NETWORK_ERROR',
    };
  }
  if (err instanceof Error) {
    return { message: err.message };
  }
  return { message: 'Terjadi kesalahan yang tidak diketahui.' };
}

export async function apiFetch<T = unknown>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { body, headers, ...rest } = options;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    credentials: 'include',
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    ...(body !== undefined ? { body: typeof body === 'string' ? body : JSON.stringify(body) } : {}),
  });

  const payload: unknown = response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    const errPayload = payload as ApiErrorPayload | null;
    throw new ApiError(
      response.status,
      errPayload?.error?.code || 'REQUEST_FAILED',
      errPayload?.error?.message || `Permintaan gagal (${response.status})`,
      errPayload?.error?.details || []
    );
  }

  return payload as T;
}
