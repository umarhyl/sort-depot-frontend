import { useCallback, useEffect, useState } from 'react';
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
import { Badge, StatusBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input, Select } from '../components/ui/FormControls';
import { EmptyState, ErrorState, TableSkeleton } from '../components/ui/StateBlocks';
import { ApiError } from '../lib/api';
import { fetchBankSampahList } from '../lib/fe2Api';
import {
  formatDateOnlyId,
  formatKategoriLabel,
  formatKg,
  formatMetodeLabel,
  formatPoin,
  formatStatusLabel,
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

export default function SetoranListPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchInput, setSearchInput] = useState(() => searchParams.get('q') ?? '');
  const [debouncedQ, setDebouncedQ] = useState(() => searchParams.get('q') ?? '');
  const [status, setStatus] = useState<StatusSetoran | ''>(() =>
    parseStatusParam(searchParams.get('status'))
  );
  const [bankSampahId, setBankSampahId] = useState(() => searchParams.get('bankSampahId') ?? '');
  const [metode, setMetode] = useState<MetodeSetoran | ''>(() =>
    parseMetodeParam(searchParams.get('metode'))
  );
  const [kategori, setKategori] = useState<KategoriSampah | ''>(() =>
    parseKategoriParam(searchParams.get('kategori'))
  );
  const [dateFrom, setDateFrom] = useState(() => searchParams.get('dateFrom') ?? '');
  const [dateTo, setDateTo] = useState(() => searchParams.get('dateTo') ?? '');
  const [sortBy, setSortBy] = useState<SortByOption>('createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrderOption>('desc');
  const [page, setPage] = useState(() => {
    const p = Number(searchParams.get('page'));
    return Number.isInteger(p) && p > 0 ? p : 1;
  });

  const advancedCount = [metode, kategori, dateFrom, dateTo].filter(Boolean).length;
  const [showAdvanced, setShowAdvanced] = useState(advancedCount > 0);

  const [banks, setBanks] = useState<BankSampah[]>([]);
  const [items, setItems] = useState<SetoranListItem[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(DEFAULT_META);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ message: string; code?: string } | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (searchInput !== debouncedQ) {
        setDebouncedQ(searchInput);
        setPage(1);
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput, debouncedQ]);

  useEffect(() => {
    const next = new URLSearchParams();
    if (debouncedQ.trim()) next.set('q', debouncedQ.trim());
    if (status) next.set('status', status);
    if (bankSampahId) next.set('bankSampahId', bankSampahId);
    if (metode) next.set('metode', metode);
    if (kategori) next.set('kategori', kategori);
    if (dateFrom) next.set('dateFrom', dateFrom);
    if (dateTo) next.set('dateTo', dateTo);
    if (page > 1) next.set('page', String(page));
    setSearchParams(next, { replace: true });
  }, [
    debouncedQ,
    status,
    bankSampahId,
    metode,
    kategori,
    dateFrom,
    dateTo,
    page,
    setSearchParams,
  ]);

  useEffect(() => {
    let active = true;
    fetchBankSampahList()
      .then((list) => {
        if (active) setBanks(list);
      })
      .catch(() => {
        // Daftar bank untuk filter bersifat opsional
      });
    return () => {
      active = false;
    };
  }, []);

  const loadList = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchSetoranList({
        q: debouncedQ,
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
      });
      setItems(res.data);
      setMeta(res.meta);
    } catch (err) {
      if (err instanceof ApiError) {
        setError({ message: err.message, code: err.code });
      } else {
        setError({ message: 'Gagal memuat daftar setoran.' });
      }
    } finally {
      setLoading(false);
    }
  }, [debouncedQ, status, bankSampahId, metode, kategori, dateFrom, dateTo, sortBy, sortOrder, page]);

  useEffect(() => {
    void loadList();
  }, [loadList]);

  const hasActiveFilter = Boolean(
    searchInput || status || bankSampahId || metode || kategori || dateFrom || dateTo
  );

  const handleReset = () => {
    setSearchInput('');
    setDebouncedQ('');
    setStatus('');
    setBankSampahId('');
    setMetode('');
    setKategori('');
    setDateFrom('');
    setDateTo('');
    setSortBy('createdAt');
    setSortOrder('desc');
    setPage(1);
  };

  const rangeStart = meta.totalItems === 0 ? 0 : (meta.page - 1) * meta.limit + 1;
  const rangeEnd = Math.min(meta.totalItems, meta.page * meta.limit);
  const pageNumbers = Array.from({ length: Math.max(1, meta.totalPages) }, (_, i) => i + 1);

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
            onClick={() => {
              setStatus('');
              setPage(1);
            }}
            className={`min-h-[44px] sm:min-h-[36px] rounded-md border px-3 text-xs font-semibold transition-colors ${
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
              onClick={() => {
                setStatus(opt);
                setPage(1);
              }}
              className={`min-h-[44px] sm:min-h-[36px] rounded-md border px-3 text-xs font-semibold transition-colors ${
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
          className="inline-flex min-h-[44px] sm:min-h-[40px] items-center justify-center gap-2 rounded-md border border-moss bg-moss px-4 text-sm font-semibold text-white transition-colors hover:bg-moss-hover"
        >
          <Plus className="h-4 w-4" weight="bold" aria-hidden="true" />
          Catat Setoran Baru
        </Link>
      </div>

      {/* Filter & Sort Panel */}
      <Card className="p-4 sm:p-5">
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
                    setDebouncedQ('');
                    setPage(1);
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
              onChange={(e) => {
                setBankSampahId(e.target.value);
                setPage(1);
              }}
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
                setSortBy(nextBy);
                setSortOrder(nextOrder);
                setPage(1);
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
            {advancedCount > 0 && <Badge tone="moss">{advancedCount}</Badge>}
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
                onChange={(e) => {
                  setMetode(e.target.value as MetodeSetoran | '');
                  setPage(1);
                }}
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
                onChange={(e) => {
                  setKategori(e.target.value as KategoriSampah | '');
                  setPage(1);
                }}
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
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setPage(1);
                }}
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
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setPage(1);
                }}
              />
            </div>
          </div>
        )}
      </Card>

      {/* Ledger Table & Mobile Reflow */}
      <Card className="overflow-hidden">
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
                          className="inline-flex min-h-[36px] items-center justify-center rounded-md border border-rule-strong bg-surface px-3 text-xs font-semibold text-ink transition-colors hover:bg-inset"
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
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  icon={<CaretLeft className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />}
                  aria-label="Halaman sebelumnya"
                >
                  <span className="hidden sm:inline">Sebelumnya</span>
                </Button>

                <div className="hidden items-center gap-1.5 sm:flex">
                  {pageNumbers.map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setPage(num)}
                      aria-current={num === meta.page ? 'page' : undefined}
                      className={`min-h-[36px] min-w-[36px] rounded-md border px-2 font-mono text-xs font-semibold tabular-nums-strict transition-colors ${
                        num === meta.page
                          ? 'border-moss bg-moss text-white'
                          : 'border-rule-strong bg-surface text-ink-secondary hover:bg-inset hover:text-ink'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  disabled={meta.page >= meta.totalPages}
                  onClick={() => setPage((p) => p + 1)}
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
