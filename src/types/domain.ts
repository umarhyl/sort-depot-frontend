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

// --- Master Data Entities (sesuai prisma/schema.prisma & API_CONTRACT.md) ---

export interface BankSampah {
  id: number;
  nama: string;
  kecamatan: string;
  alamat: string;
  aktif: boolean;
  createdAt?: string;
}

export interface JenisSampah {
  id: number;
  nama: string;
  kategori: KategoriSampah;
  poinPerKg: number;
  createdAt?: string;
}

export interface Warga {
  id: number;
  nama: string;
  noTelepon: string;
  alamat: string;
  saldoPoin: number;
  createdAt?: string;
}

export interface KapasitasBankSampah {
  id: number;
  bankSampahId: number;
  namaBank: string;
  jenisSampahId: number;
  namaJenis: string;
  kategori: KategoriSampah;
  kapasitasMaksKg: number;
  terisiKg: number;
  sisaKg: number;
  persenTerisi: number;
  updatedAt?: string;
}

// --- Dashboard Summary (GET /api/dashboard/summary) ---

export interface DashboardRingkasan {
  totalSetoran: number;
  totalBeratKg: number;
  totalPoin: number;
  menungguVerifikasi: number;
}

export interface DashboardStatusItem {
  status: StatusSetoran;
  jumlah: number;
  totalBeratKg: number;
}

export interface DashboardKategoriItem {
  kategori: KategoriSampah;
  totalBeratKg: number;
  totalPoin: number;
}

export interface DashboardSummaryData {
  ringkasan: DashboardRingkasan;
  perStatus: DashboardStatusItem[];
  perKategori: DashboardKategoriItem[];
  kapasitasBank: KapasitasBankSampah[];
  updatedAt: string;
}

export interface DashboardFilterParams {
  bankSampahId?: string;
  status?: StatusSetoran | '';
}

export const KATEGORI_OPTIONS: readonly KategoriSampah[] = [
  'PLASTIK',
  'KERTAS',
  'LOGAM',
  'KACA',
  'MINYAK_JELANTAH',
  'ELEKTRONIK',
] as const;

export const STATUS_OPTIONS: readonly StatusSetoran[] = [
  'DIAJUKAN',
  'DISETUJUI',
  'SELESAI',
  'DITOLAK',
  'DIBATALKAN',
] as const;
