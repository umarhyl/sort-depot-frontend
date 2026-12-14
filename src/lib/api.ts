import type { ActorRole, ApiErrorPayload } from '../types/domain';

const API_BASE_URL = (
  (typeof import.meta.env !== 'undefined' ? import.meta.env.VITE_API_URL : undefined) ||
  'http://localhost:3000/api'
).replace(/\/$/, '');
export const ROLE_STORAGE_KEY = 'sortDepotRole';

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

export function getActiveRole(): ActorRole {
  try {
    if (typeof localStorage === 'undefined') return 'PENGURUS';
    const stored = localStorage.getItem(ROLE_STORAGE_KEY);
    return stored === 'WARGA' ? 'WARGA' : 'PENGURUS';
  } catch {
    return 'PENGURUS';
  }
}

export function setActiveRole(role: ActorRole): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(ROLE_STORAGE_KEY, role);
    }
  } catch {
    // Storage unavailable
  }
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
  const roleLabel = getActiveRole() === 'WARGA' ? 'Warga' : 'Pengurus';

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    credentials: 'include',
    headers: {
      'X-Actor-Role': roleLabel,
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
