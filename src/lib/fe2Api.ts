import { apiFetch, ApiError } from './api';
import type {
  ApiResponse,
  BankSampah,
  DashboardFilterParams,
  DashboardSummaryData,
  JenisSampah,
  KapasitasBankSampah,
  KategoriSampah,
  Warga,
} from '../types/domain';

interface RawKapasitasItem {
  id: number;
  bankSampahId: number;
  namaBank?: string;
  bankSampah?: { id?: number; nama?: string };
  jenisSampahId: number;
  namaJenis?: string;
  kategori?: KategoriSampah;
  jenisSampah?: { id?: number; nama?: string; kategori?: KategoriSampah };
  kapasitasMaksKg: number | string;
  terisiKg: number | string;
  sisaKg?: number | string;
  persenTerisi?: number | string;
  updatedAt?: string;
}

export function normalizeKapasitas(raw: RawKapasitasItem): KapasitasBankSampah {
  const kapasitasMaksKg = Number(raw.kapasitasMaksKg ?? 0);
  const terisiKg = Number(raw.terisiKg ?? 0);
  const sisaKg =
    raw.sisaKg !== undefined
      ? Number(raw.sisaKg)
      : Math.max(0, Number((kapasitasMaksKg - terisiKg).toFixed(2)));
  const persenTerisi =
    raw.persenTerisi !== undefined
      ? Number(raw.persenTerisi)
      : kapasitasMaksKg > 0
      ? Math.round((terisiKg / kapasitasMaksKg) * 1000) / 10
      : 0;

  return {
    id: Number(raw.id),
    bankSampahId: Number(raw.bankSampahId ?? raw.bankSampah?.id ?? 0),
    namaBank: raw.namaBank || raw.bankSampah?.nama || `Bank Sampah #${raw.bankSampahId}`,
    jenisSampahId: Number(raw.jenisSampahId ?? raw.jenisSampah?.id ?? 0),
    namaJenis: raw.namaJenis || raw.jenisSampah?.nama || `Jenis #${raw.jenisSampahId}`,
    kategori: (raw.kategori || raw.jenisSampah?.kategori || 'PLASTIK') as KategoriSampah,
    kapasitasMaksKg,
    terisiKg,
    sisaKg,
    persenTerisi,
    updatedAt: raw.updatedAt,
  };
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

// --- Dashboard Summary ---

export async function fetchDashboardSummary(
  filters: DashboardFilterParams = {},
  signal?: AbortSignal
): Promise<DashboardSummaryData> {
  const params = new URLSearchParams();
  if (filters.bankSampahId) params.set('bankSampahId', filters.bankSampahId);
  if (filters.status) params.set('status', filters.status);

  const query = params.toString();
  const path = `/dashboard/summary${query ? `?${query}` : ''}`;

  const res = await apiFetch<ApiResponse<DashboardSummaryData>>(path, { signal });
  const raw = res.data;

  return {
    ringkasan: {
      totalSetoran: Number(raw.ringkasan?.totalSetoran ?? 0),
      totalBeratKg: Number(raw.ringkasan?.totalBeratKg ?? 0),
      totalPoin: Number(raw.ringkasan?.totalPoin ?? 0),
      menungguVerifikasi: Number(raw.ringkasan?.menungguVerifikasi ?? 0),
    },
    perStatus: Array.isArray(raw.perStatus)
      ? raw.perStatus.map((item) => ({
          status: item.status,
          jumlah: Number(item.jumlah ?? 0),
          totalBeratKg: Number(item.totalBeratKg ?? 0),
        }))
      : [],
    perKategori: Array.isArray(raw.perKategori)
      ? raw.perKategori.map((item) => ({
          kategori: item.kategori,
          totalBeratKg: Number(item.totalBeratKg ?? 0),
          totalPoin: Number(item.totalPoin ?? 0),
        }))
      : [],
    kapasitasBank: Array.isArray(raw.kapasitasBank)
      ? raw.kapasitasBank.map((item) => normalizeKapasitas(item as unknown as RawKapasitasItem))
      : [],
    updatedAt: raw.updatedAt || new Date().toISOString(),
  };
}

// --- Bank Sampah Master (/api/bank-sampah) ---

export interface BankSampahPayload {
  nama: string;
  kecamatan: string;
  alamat: string;
  aktif: boolean;
}

export async function fetchBankSampahList(signal?: AbortSignal): Promise<BankSampah[]> {
  const res = await apiFetch<ApiResponse<BankSampah[]>>('/bank-sampah', { signal });
  return Array.isArray(res.data) ? res.data : [];
}

export async function createBankSampah(payload: BankSampahPayload): Promise<BankSampah> {
  const res = await apiFetch<ApiResponse<BankSampah>>('/bank-sampah', {
    method: 'POST',
    body: payload,
  });
  return res.data;
}

export async function updateBankSampah(id: number, payload: BankSampahPayload): Promise<BankSampah> {
  const res = await apiFetch<ApiResponse<BankSampah>>(`/bank-sampah/${id}`, {
    method: 'PUT',
    body: payload,
  });
  return res.data;
}

export async function deleteBankSampah(id: number): Promise<void> {
  await apiFetch(`/bank-sampah/${id}`, { method: 'DELETE' });
}

// --- Jenis Sampah Master (/api/jenis-sampah) ---

export interface JenisSampahPayload {
  nama: string;
  kategori: KategoriSampah;
  poinPerKg: number;
}

export async function fetchJenisSampahList(signal?: AbortSignal): Promise<JenisSampah[]> {
  const res = await apiFetch<ApiResponse<JenisSampah[]>>('/jenis-sampah', { signal });
  return Array.isArray(res.data)
    ? res.data.map((item) => ({
        ...item,
        poinPerKg: Number(item.poinPerKg ?? 0),
      }))
    : [];
}

export async function createJenisSampah(payload: JenisSampahPayload): Promise<JenisSampah> {
  const res = await apiFetch<ApiResponse<JenisSampah>>('/jenis-sampah', {
    method: 'POST',
    body: payload,
  });
  return res.data;
}

export async function updateJenisSampah(id: number, payload: JenisSampahPayload): Promise<JenisSampah> {
  const res = await apiFetch<ApiResponse<JenisSampah>>(`/jenis-sampah/${id}`, {
    method: 'PUT',
    body: payload,
  });
  return res.data;
}

export async function deleteJenisSampah(id: number): Promise<void> {
  await apiFetch(`/jenis-sampah/${id}`, { method: 'DELETE' });
}

// --- Warga Master (/api/warga) ---

export interface WargaPayload {
  nama: string;
  noTelepon: string;
  alamat: string;
}

export async function fetchWargaList(signal?: AbortSignal): Promise<Warga[]> {
  const res = await apiFetch<ApiResponse<Warga[]>>('/warga', { signal });
  return Array.isArray(res.data)
    ? res.data.map((item) => ({
        ...item,
        saldoPoin: Number(item.saldoPoin ?? 0),
      }))
    : [];
}

export async function createWarga(payload: WargaPayload): Promise<Warga> {
  const res = await apiFetch<ApiResponse<Warga>>('/warga', {
    method: 'POST',
    body: payload,
  });
  return res.data;
}

export async function updateWarga(id: number, payload: WargaPayload): Promise<Warga> {
  const res = await apiFetch<ApiResponse<Warga>>(`/warga/${id}`, {
    method: 'PUT',
    body: payload,
  });
  return res.data;
}

export async function deleteWarga(id: number): Promise<void> {
  await apiFetch(`/warga/${id}`, { method: 'DELETE' });
}

// --- Kapasitas & Pengangkutan (/api/kapasitas) ---

export interface CreateKapasitasPayload {
  bankSampahId: number;
  jenisSampahId: number;
  kapasitasMaksKg: number;
}

export interface UpdateKapasitasPayload {
  kapasitasMaksKg: number;
}

export interface AngkutKapasitasPayload {
  beratAngkutKg: number;
}

export async function fetchKapasitasList(
  bankSampahId?: string,
  signal?: AbortSignal
): Promise<KapasitasBankSampah[]> {
  const query = bankSampahId ? `?bankSampahId=${encodeURIComponent(bankSampahId)}` : '';
  const res = await apiFetch<ApiResponse<RawKapasitasItem[]>>(`/kapasitas${query}`, { signal });
  return Array.isArray(res.data) ? res.data.map(normalizeKapasitas) : [];
}

export async function createKapasitas(payload: CreateKapasitasPayload): Promise<KapasitasBankSampah> {
  const res = await apiFetch<ApiResponse<RawKapasitasItem>>('/kapasitas', {
    method: 'POST',
    body: payload,
  });
  return normalizeKapasitas(res.data);
}

export async function updateKapasitas(
  id: number,
  payload: UpdateKapasitasPayload
): Promise<KapasitasBankSampah> {
  const res = await apiFetch<ApiResponse<RawKapasitasItem>>(`/kapasitas/${id}`, {
    method: 'PUT',
    body: payload,
  });
  return normalizeKapasitas(res.data);
}

export async function angkutKapasitas(
  id: number,
  payload: AngkutKapasitasPayload
): Promise<KapasitasBankSampah> {
  const res = await apiFetch<ApiResponse<RawKapasitasItem>>(`/kapasitas/${id}/angkut`, {
    method: 'POST',
    body: payload,
  });
  return normalizeKapasitas(res.data);
}
