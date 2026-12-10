import { apiFetch } from './api';
import type {
  ActorRole,
  ApiResponse,
  PaginationMeta,
  SetoranDetail,
  SetoranFormOptions,
  SetoranListItem,
  SetoranListQuery,
  SetoranMutationPayload,
} from '../types/domain';

function toActorLabel(role: ActorRole): 'Warga' | 'Pengurus' {
  return role === 'WARGA' ? 'Warga' : 'Pengurus';
}

export async function fetchSetoranFormOptions(
  bankSampahId?: number | string,
  signal?: AbortSignal
): Promise<SetoranFormOptions> {
  const qs = bankSampahId ? `?bankSampahId=${encodeURIComponent(String(bankSampahId))}` : '';
  const res = await apiFetch<ApiResponse<SetoranFormOptions>>(`/options/setoran-form${qs}`, {
    signal,
  });
  return res.data;
}

export async function fetchSetoranList(
  query: SetoranListQuery,
  signal?: AbortSignal
): Promise<{ data: SetoranListItem[]; meta: PaginationMeta }> {
  const params = new URLSearchParams();
  if (query.q?.trim()) params.set('q', query.q.trim());
  if (query.status) params.set('status', query.status);
  if (query.bankSampahId) params.set('bankSampahId', query.bankSampahId);
  if (query.metode) params.set('metode', query.metode);
  if (query.kategori) params.set('kategori', query.kategori);
  if (query.dateFrom) params.set('dateFrom', query.dateFrom);
  if (query.dateTo) params.set('dateTo', query.dateTo);
  if (query.sortBy) params.set('sortBy', query.sortBy);
  if (query.sortOrder) params.set('sortOrder', query.sortOrder);
  if (query.page) params.set('page', String(query.page));
  if (query.limit) params.set('limit', String(query.limit));

  const qs = params.toString();
  const res = await apiFetch<ApiResponse<SetoranListItem[], PaginationMeta>>(
    `/setoran${qs ? `?${qs}` : ''}`,
    { signal }
  );
  return {
    data: res.data,
    meta: res.meta ?? { page: 1, limit: 5, totalItems: res.data.length, totalPages: 1 },
  };
}

export async function fetchSetoranDetail(
  id: number | string,
  signal?: AbortSignal
): Promise<SetoranDetail> {
  const res = await apiFetch<ApiResponse<SetoranDetail>>(`/setoran/${id}`, { signal });
  return res.data;
}

export async function createSetoran(
  payload: SetoranMutationPayload,
  role: ActorRole
): Promise<SetoranDetail> {
  const res = await apiFetch<ApiResponse<SetoranDetail>>('/setoran', {
    method: 'POST',
    body: { ...payload, aktor: toActorLabel(role) },
  });
  return res.data;
}

export async function updateSetoran(
  id: number | string,
  payload: SetoranMutationPayload,
  role: ActorRole
): Promise<SetoranDetail> {
  const res = await apiFetch<ApiResponse<SetoranDetail>>(`/setoran/${id}`, {
    method: 'PUT',
    body: { ...payload, aktor: toActorLabel(role) },
  });
  return res.data;
}

export async function deleteSetoran(id: number | string): Promise<void> {
  await apiFetch(`/setoran/${id}`, { method: 'DELETE' });
}

export async function transitionSetoran(
  id: number | string,
  action: 'approve' | 'reject' | 'complete' | 'cancel',
  role: ActorRole,
  alasan?: string
): Promise<SetoranDetail> {
  const res = await apiFetch<ApiResponse<SetoranDetail>>(`/setoran/${id}/${action}`, {
    method: 'POST',
    body: {
      aktor: toActorLabel(role),
      ...(alasan !== undefined ? { alasan } : {}),
    },
  });
  return res.data;
}
