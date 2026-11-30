export type ActorRole = 'WARGA' | 'PENGURUS';

export type KategoriSampah =
  | 'PLASTIK'
  | 'KERTAS'
  | 'LOGAM'
  | 'KACA'
  | 'MINYAK_JELANTAH'
  | 'ELEKTRONIK';

export type MetodeSetoran = 'ANTAR_SENDIRI' | 'JEMPUT';

export type StatusSetoran = 'DIAJUKAN' | 'DISETUJUI' | 'SELESAI' | 'DITOLAK' | 'DIBATALKAN';

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}

export interface ApiResponse<T, M = Record<string, unknown>> {
  data: T;
  meta?: M;
}

export interface ApiErrorPayload {
  error: {
    code: string;
    message: string;
    details?: unknown[];
  };
}

export interface AppOutletContext {
  role: ActorRole;
  setRole: (role: ActorRole) => void;
}
