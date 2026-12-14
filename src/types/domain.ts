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

export interface AuthWargaProfile {
  id: number;
  nama: string;
  noTelepon: string;
  alamat: string;
  saldoPoin: number;
}

export interface AuthUser {
  id: number;
  username: string;
  nama: string;
  role: ActorRole;
  wargaId: number | null;
  warga?: AuthWargaProfile | null;
}

export interface AppOutletContext {
  role: ActorRole;
  user: AuthUser;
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

export const METODE_OPTIONS: readonly MetodeSetoran[] = ['ANTAR_SENDIRI', 'JEMPUT'] as const;

// --- Setoran Flow (FE-02, FE-03, FE-06) ---

export interface SetoranFormWargaOption {
  id: number;
  nama: string;
  noTelepon: string;
  saldoPoin: number;
}

export interface SetoranFormBankOption {
  id: number;
  nama: string;
  kecamatan: string;
}

export interface SetoranFormJenisOption {
  id: number;
  nama: string;
  kategori: KategoriSampah;
  poinPerKg: number;
  kapasitasMaksKg: number;
  terisiKg: number;
  sisaKg: number;
}

export interface SetoranFormOptions {
  warga: SetoranFormWargaOption[];
  bankSampah: SetoranFormBankOption[];
  jenisSampah: SetoranFormJenisOption[];
}

export interface SetoranListItem {
  id: number;
  kodeSetoran: string;
  status: StatusSetoran;
  metode: MetodeSetoran;
  jadwalTanggal: string;
  totalBeratKg: number;
  totalPoin: number;
  warga: { id: number; nama: string };
  bankSampah: { id: number; nama: string };
  jumlahItem: number;
  createdAt: string;
}

export interface DetailSetoranItem {
  id: number;
  jenisSampahId: number;
  namaJenis: string;
  kategori: KategoriSampah;
  beratKg: number;
  poinPerKgSnapshot: number;
  subtotalPoin: number;
  sisaKapasitasKg: number;
}

export interface LogSetoranItem {
  id: number;
  statusSebelumnya: StatusSetoran | null;
  statusBaru: StatusSetoran;
  aksi: string;
  aktor: string;
  keterangan: string | null;
  createdAt: string;
}

export interface SetoranDetail {
  id: number;
  kodeSetoran: string;
  status: StatusSetoran;
  metode: MetodeSetoran;
  jadwalTanggal: string;
  totalBeratKg: number;
  totalPoin: number;
  catatan: string | null;
  alasanStatus: string | null;
  warga: { id: number; nama: string; noTelepon: string; saldoPoin: number };
  bankSampah: { id: number; nama: string; kecamatan: string; aktif: boolean };
  detailSetoran: DetailSetoranItem[];
  logSetoran: LogSetoranItem[];
}

export interface SetoranMutationPayload {
  wargaId: number;
  bankSampahId: number;
  metode: MetodeSetoran;
  jadwalTanggal: string;
  catatan?: string | null;
  aktor?: 'Warga' | 'Pengurus';
  items: Array<{ jenisSampahId: number; beratKg: number }>;
}

export interface SetoranListQuery {
  q?: string;
  status?: StatusSetoran | '';
  bankSampahId?: string;
  metode?: MetodeSetoran | '';
  kategori?: KategoriSampah | '';
  dateFrom?: string;
  dateTo?: string;
  sortBy?: 'createdAt' | 'jadwalTanggal' | 'totalBeratKg' | 'totalPoin';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface CapacityExceededDetail {
  jenisSampahId: number;
  namaJenis: string;
  dimintaKg: number;
  sisaKg: number;
}
