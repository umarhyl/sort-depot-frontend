import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import {
  ArrowCounterClockwise,
  CalendarBlank,
  CaretLeft,
  CaretRight,
  MagnifyingGlass,
  Plus,
  SlidersHorizontal,
  Truck,
  X,
} from '@phosphor-icons/react';
import { StatusBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardBody } from '../components/ui/Card';
import { Input, Select } from '../components/ui/FormControls';
import { EmptyState, ErrorState, TableSkeleton } from '../components/ui/StateBlocks';
import { extractApiError } from '../lib/api';
import { fetchBankSampahList } from '../lib/fe2Api';
import {
  formatDateOnlyId,
  formatKategoriLabel,
  formatKg,
  formatMetodeLabel,
  formatPoin,
  formatStatusLabel,
  getVisiblePages,
} from '../lib/format';
import { fetchSetoranList } from '../lib/setoranApi';
import {
  KATEGORI_OPTIONS,
  METODE_OPTIONS,
  STATUS_OPTIONS,
  type BankSampah,
  type KategoriSampah,
  type MetodeSetoran,
  type PaginationMeta,
  type SetoranListItem,
  type StatusSetoran,
} from '../types/domain';

type SortByOption = 'createdAt' | 'jadwalTanggal' | 'totalBeratKg' | 'totalPoin';
type SortOrderOption = 'asc' | 'desc';

const DEFAULT_META: PaginationMeta = { page: 1, limit: 5, totalItems: 0, totalPages: 1 };

function parseStatusParam(raw: string | null): StatusSetoran | '' {
  return raw && (STATUS_OPTIONS as readonly string[]).includes(raw) ? (raw as StatusSetoran) : '';
}

function parseMetodeParam(raw: string | null): MetodeSetoran | '' {
  return raw && (METODE_OPTIONS as readonly string[]).includes(raw) ? (raw as MetodeSetoran) : '';
}

function parseKategoriParam(raw: string | null): KategoriSampah | '' {
  return raw && (KATEGORI_OPTIONS as readonly string[]).includes(raw)
    ? (raw as KategoriSampah)
    : '';
}

const VALID_SORT_BY: ReadonlySet<string> = new Set([
  'createdAt',
  'jadwalTanggal',
  'totalBeratKg',
  'totalPoin',
]);

function parseSortByParam(raw: string | null): SortByOption {
  return raw && VALID_SORT_BY.has(raw) ? (raw as SortByOption) : 'createdAt';
}

function parseSortOrderParam(raw: string | null): SortOrderOption {
  return raw === 'asc' ? 'asc' : 'desc';
}

function parsePageParam(raw: string | null): number {
  const p = Number(raw);
  return Number.isInteger(p) && p > 0 ? p : 1;
}

export default function SetoranListPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const urlQ = searchParams.get('q') ?? '';
  const status = parseStatusParam(searchParams.get('status'));
  const bankSampahId = searchParams.get('bankSampahId') ?? '';
  const metode = parseMetodeParam(searchParams.get('metode'));
  const kategori = parseKategoriParam(searchParams.get('kategori'));
  const dateFrom = searchParams.get('dateFrom') ?? '';
  const dateTo = searchParams.get('dateTo') ?? '';
  const sortBy = parseSortByParam(searchParams.get('sortBy'));
  const sortOrder = parseSortOrderParam(searchParams.get('sortOrder'));
  const page = parsePageParam(searchParams.get('page'));

  const [searchInput, setSearchInput] = useState(urlQ);
  const advancedCount = [metode, kategori, dateFrom, dateTo].filter(Boolean).length;
  const [showAdvanced, setShowAdvanced] = useState(advancedCount > 0);

  const [banks, setBanks] = useState<BankSampah[]>([]);
  const [items, setItems] = useState<SetoranListItem[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(DEFAULT_META);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ message: string; code?: string } | null>(null);

  const listAbortRef = useRef<AbortController | null>(null);

  const updateParams = useCallback(
    (
      patch: Record<string, string | null>,
      options: { resetPage?: boolean; replace?: boolean } = {}
    ) => {
      const next = new URLSearchParams(searchParams);
      for (const [key, val] of Object.entries(patch)) {
        if (!val) next.delete(key);
        else next.set(key, val);
      }
      if (options.resetPage !== false && !('page' in patch)) {
        next.delete('page');
      }
      if (next.get('page') === '1') next.delete('page');
      if (next.get('sortBy') === 'createdAt') next.delete('sortBy');
      if (next.get('sortOrder') === 'desc') next.delete('sortOrder');
      setSearchParams(next, { replace: options.replace ?? false });
    },
    [searchParams, setSearchParams]
  );

  // Sync local search input and advanced panel on browser Back/Forward
  useEffect(() => {
    setSearchInput(urlQ);
  }, [urlQ]);

  useEffect(() => {
    if (advancedCount > 0) setShowAdvanced(true);
  }, [advancedCount]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const trimmed = searchInput.trim();
      if (trimmed !== urlQ) {
        updateParams({ q: trimmed || null }, { resetPage: true, replace: true });
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput, urlQ, updateParams]);

  useEffect(() => {
    const controller = new AbortController();
    fetchBankSampahList(controller.signal)
      .then((list) => setBanks(list))
      .catch(() => {
        // Daftar bank untuk filter bersifat opsional
      });
    return () => controller.abort();
  }, []);

  const loadList = useCallback(async () => {
    listAbortRef.current?.abort();
    const controller = new AbortController();
    listAbortRef.current = controller;

    setLoading(true);
    setError(null);
    try {
      const res = await fetchSetoranList(
        {
          q: urlQ,
          status,
          bankSampahId,
          metode,
          kategori,
          dateFrom,
          dateTo,
          sortBy,
          sortOrder,
          page,
          limit: 5,
        },
        controller.signal
      );
      if (listAbortRef.current !== controller) return;
      setItems(res.data);
      setMeta(res.meta);
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
      const parsed = extractApiError(err);
      setError({ message: parsed.message, code: parsed.code });
    } finally {
      if (listAbortRef.current === controller) {
        setLoading(false);
      }
    }
  }, [urlQ, status, bankSampahId, metode, kategori, dateFrom, dateTo, sortBy, sortOrder, page]);

  useEffect(() => {
    void loadList();
    return () => {
      listAbortRef.current?.abort();
    };
  }, [loadList]);

  const hasActiveFilter = Boolean(
    searchInput || status || bankSampahId || metode || kategori || dateFrom || dateTo
  );

  const handleReset = () => {
    setSearchInput('');
    setSearchParams(new URLSearchParams());
  };

  const rangeStart = meta.totalItems === 0 ? 0 : (meta.page - 1) * meta.limit + 1;
  const rangeEnd = Math.min(meta.totalItems, meta.page * meta.limit);
  const visiblePages = getVisiblePages(meta.page, Math.max(1, meta.totalPages));

  return (
    <section className="space-y-5">
      {/* Status Tabs + Primary Action */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Filter cepat status setoran"
        >
          <button
            type="button"
            role="tab"
            aria-selected={status === ''}
            onClick={() => updateParams({ status: null })}
            className={`min-h-[44px] sm:min-h-[36px] rounded-full border px-3.5 text-xs font-semibold transition-colors ${
              status === ''
                ? 'border-moss bg-moss text-white'
                : 'border-rule-strong bg-surface text-ink-secondary hover:bg-inset hover:text-ink'
            }`}
          >
            Semua
          </button>
          {STATUS_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              role="tab"
              aria-selected={status === opt}
              onClick={() => updateParams({ status: opt })}
              className={`min-h-[44px] sm:min-h-[36px] rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                status === opt
                  ? 'border-moss bg-moss text-white'
                  : 'border-rule-strong bg-surface text-ink-secondary hover:bg-inset hover:text-ink'
              }`}
            >
              {formatStatusLabel(opt)}
            </button>
          ))}
        </div>

        <Link
          to="/setoran/baru"
          className="inline-flex min-h-[44px] sm:min-h-[40px] items-center justify-center gap-2 rounded-full border border-moss bg-moss px-4 text-sm font-semibold text-white transition-colors hover:bg-moss-hover"
        >
          <Plus className="h-4 w-4" weight="bold" aria-hidden="true" />
          Catat Setoran Baru
        </Link>
      </div>

      {/* Filter & Sort Panel */}
      <Card>
        <CardBody className="p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="md:col-span-5">
            <label
              htmlFor="setoran-search"
              className="mb-1.5 block text-xs font-semibold text-ink-secondary"
            >
              Pencarian
            </label>
            <div className="relative">
              <MagnifyingGlass
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <Input
                id="setoran-search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Cari kode tiket, nama warga, atau bank sampah"
                className="pl-9 pr-10"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    updateParams({ q: null });
                  }}
                  aria-label="Hapus kata kunci pencarian"
                  className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded text-ink-muted hover:bg-inset hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <div className="md:col-span-4">
            <label
              htmlFor="filter-bank"
              className="mb-1.5 block text-xs font-semibold text-ink-secondary"
            >
              Bank Sampah
            </label>
            <Select
              id="filter-bank"
              value={bankSampahId}
              onChange={(e) => updateParams({ bankSampahId: e.target.value || null })}
            >
              <option value="">Semua Bank Sampah</option>
              {banks.map((b) => (
                <option key={b.id} value={String(b.id)}>
                  {b.nama}
                  {!b.aktif ? ' (Nonaktif)' : ''}
                </option>
              ))}
            </Select>
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="filter-sort"
              className="mb-1.5 block text-xs font-semibold text-ink-secondary"
            >
              Urutkan
            </label>
            <Select
              id="filter-sort"
              value={`${sortBy}:${sortOrder}`}
              onChange={(e) => {
                const [nextBy, nextOrder] = e.target.value.split(':') as [
                  SortByOption,
                  SortOrderOption,
                ];
                updateParams({ sortBy: nextBy, sortOrder: nextOrder });
              }}
            >
              <option value="createdAt:desc">Pengajuan Terbaru</option>
              <option value="createdAt:asc">Pengajuan Terlama</option>
              <option value="jadwalTanggal:desc">Jadwal Terbaru</option>
              <option value="jadwalTanggal:asc">Jadwal Terdekat</option>
              <option value="totalBeratKg:desc">Berat Terbesar</option>
              <option value="totalBeratKg:asc">Berat Terkecil</option>
              <option value="totalPoin:desc">Poin Tertinggi</option>
              <option value="totalPoin:asc">Poin Terendah</option>
            </Select>
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-rule pt-3">
          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            aria-expanded={showAdvanced}
            className="inline-flex min-h-[44px] sm:min-h-[36px] items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold text-ink-secondary transition-colors hover:bg-inset hover:text-ink"
          >
            <SlidersHorizontal className="h-4 w-4 text-moss-text" aria-hidden="true" />
            <span>{showAdvanced ? 'Sembunyikan Filter Lanjutan' : 'Filter Lanjutan'}</span>
            {advancedCount > 0 && (
              <span className="font-mono text-xs font-bold text-moss-text">({advancedCount})</span>
            )}
          </button>

          {hasActiveFilter && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleReset}
              icon={<ArrowCounterClockwise className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              Reset Filter
            </Button>
          )}
        </div>

        {showAdvanced && (
          <div className="mt-3 grid gap-3 border-t border-dashed border-rule pt-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="filter-metode"
                className="mb-1.5 block text-xs font-semibold text-ink-secondary"
              >
                Metode Setoran
              </label>
              <Select
                id="filter-metode"
                value={metode}
                onChange={(e) => updateParams({ metode: e.target.value || null })}
              >
                <option value="">Semua Metode</option>
                {METODE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {formatMetodeLabel(opt)}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label
                htmlFor="filter-kategori"
                className="mb-1.5 block text-xs font-semibold text-ink-secondary"
              >
                Kategori Sampah
              </label>
              <Select
                id="filter-kategori"
                value={kategori}
                onChange={(e) => updateParams({ kategori: e.target.value || null })}
              >
                <option value="">Semua Kategori</option>
                {KATEGORI_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {formatKategoriLabel(opt)}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label
                htmlFor="filter-date-from"
                className="mb-1.5 block text-xs font-semibold text-ink-secondary"
              >
                Jadwal Dari
              </label>
              <Input
                id="filter-date-from"
                type="date"
                value={dateFrom}
                onChange={(e) => updateParams({ dateFrom: e.target.value || null })}
              />
            </div>

            <div>
              <label
                htmlFor="filter-date-to"
                className="mb-1.5 block text-xs font-semibold text-ink-secondary"
              >
                Jadwal Sampai
              </label>
              <Input
                id="filter-date-to"
                type="date"
                value={dateTo}
                onChange={(e) => updateParams({ dateTo: e.target.value || null })}
              />
            </div>
          </div>
        )}
        </CardBody>
      </Card>

      {/* Ledger Table & Mobile Reflow */}
      <Card innerClassName="overflow-hidden">
        {loading ? (
          <TableSkeleton rows={5} columns={6} label="Memuat daftar setoran..." />
        ) : error ? (
          <div className="p-4">
            <ErrorState message={error.message} code={error.code} onRetry={loadList} />
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            title={hasActiveFilter ? 'Tidak ada setoran yang cocok' : 'Belum ada transaksi setoran'}
            description={
              hasActiveFilter
                ? 'Ubah kata kunci pencarian atau reset filter aktif untuk menampilkan semua setoran.'
                : 'Catat pengajuan setoran pertama untuk mulai melacak timbangan dan poin warga.'
            }
            action={
              hasActiveFilter ? (
                <Button variant="outline" size="sm" onClick={handleReset}>
                  Reset Filter
                </Button>
              ) : (
                <Link
                  to="/setoran/baru"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-moss px-4 text-xs font-semibold text-white hover:bg-moss-hover"
                >
                  <Plus className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />
                  Catat Setoran Baru
                </Link>
              )
            }
          />
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-rule bg-inset/70 text-xs font-semibold text-ink-secondary">
                  <tr>
                    <th className="px-5 py-3.5">Kode Tiket</th>
                    <th className="px-4 py-3.5">Warga &amp; Bank Sampah</th>
                    <th className="px-4 py-3.5">Jadwal &amp; Metode</th>
                    <th className="px-4 py-3.5 text-right">Berat &amp; Item</th>
                    <th className="px-4 py-3.5 text-right">Total Poin</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dashed divide-rule">
                  {items.map((row) => (
                    <tr key={row.id} className="transition-colors hover:bg-inset/45">
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <Link
                          to={`/setoran/${row.id}`}
                          className="font-mono text-xs font-semibold text-moss-text underline-offset-4 hover:underline"
                        >
                          {row.kodeSetoran}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-ink">{row.warga.nama}</div>
                        <div className="text-xs text-ink-muted">{row.bankSampah.nama}</div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <div className="text-ink">{formatDateOnlyId(row.jadwalTanggal)}</div>
                        <div className="text-xs text-ink-muted">
                          {formatMetodeLabel(row.metode)}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right font-mono tabular-nums-strict">
                        <div className="font-semibold text-ink">{formatKg(row.totalBeratKg)}</div>
                        <div className="font-sans text-xs text-ink-muted">
                          {row.jumlahItem} jenis
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right font-mono font-semibold text-moss-text tabular-nums-strict">
                        {formatPoin(row.totalPoin)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <StatusBadge status={row.status} />
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-right">
                        <Link
                          to={`/setoran/${row.id}`}
                          className="inline-flex min-h-[36px] items-center justify-center rounded-full border border-rule-strong bg-surface px-3.5 text-xs font-semibold text-ink transition-colors hover:bg-inset"
                        >
                          Buka Tiket
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="divide-y divide-dashed divide-rule md:hidden">
              {items.map((row) => (
                <Link
                  key={row.id}
                  to={`/setoran/${row.id}`}
                  className="block space-y-2.5 p-4 transition-colors hover:bg-inset/45"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-moss-text">
                      {row.kodeSetoran}
                    </span>
                    <StatusBadge status={row.status} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-ink">{row.warga.nama}</p>
                    <p className="text-xs text-ink-muted">{row.bankSampah.nama}</p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                    <div className="flex flex-wrap items-center gap-3 text-ink-muted">
                      <span className="inline-flex items-center gap-1">
                        <CalendarBlank className="h-3.5 w-3.5" aria-hidden="true" />
                        {formatDateOnlyId(row.jadwalTanggal)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                        {formatMetodeLabel(row.metode)}
                      </span>
                    </div>
                    <div className="font-mono font-semibold text-ink tabular-nums-strict">
                      {formatKg(row.totalBeratKg)} /{' '}
                      <span className="text-moss-text">{formatPoin(row.totalPoin)}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-rule bg-inset/50 px-4 py-3 sm:px-5 text-xs text-ink-secondary">
              <span className="font-mono tabular-nums-strict">
                Menampilkan <strong className="text-ink">{rangeStart}-{rangeEnd}</strong> dari{' '}
                <strong className="text-ink">{meta.totalItems}</strong> setoran
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={meta.page <= 1}
                  onClick={() => updateParams({ page: String(Math.max(1, meta.page - 1)) }, { resetPage: false })}
                  icon={<CaretLeft className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />}
                  aria-label="Halaman sebelumnya"
                >
                  <span className="hidden sm:inline">Sebelumnya</span>
                </Button>

                <div className="hidden items-center gap-1.5 sm:flex">
                  {visiblePages.map((entry, idx) =>
                    entry === 'ellipsis' ? (
                      <span
                        key={`ellipsis-${idx}`}
                        className="px-1.5 font-mono text-ink-muted"
                        aria-hidden="true"
                      >
                        …
                      </span>
                    ) : (
                      <button
                        key={entry}
                        type="button"
                        onClick={() => updateParams({ page: String(entry) }, { resetPage: false })}
                        aria-current={entry === meta.page ? 'page' : undefined}
                        className={`min-h-[36px] min-w-[36px] rounded-full border px-2 font-mono text-xs font-semibold tabular-nums-strict transition-colors ${
                          entry === meta.page
                            ? 'border-moss bg-moss text-white'
                            : 'border-rule-strong bg-surface text-ink-secondary hover:bg-inset hover:text-ink'
                        }`}
                      >
                        {entry}
                      </button>
                    )
                  )}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  disabled={meta.page >= meta.totalPages}
                  onClick={() => updateParams({ page: String(meta.page + 1) }, { resetPage: false })}
                  aria-label="Halaman berikutnya"
                >
                  <span className="hidden sm:inline">Berikutnya</span>
                  <CaretRight className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>
    </section>
  );
}
