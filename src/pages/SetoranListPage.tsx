import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ChevronLeft, ChevronRight, Plus, RotateCcw, Search } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { StatusBadge } from '../components/ui/Badge';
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

export default function SetoranListPage() {
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [status, setStatus] = useState<StatusSetoran | ''>('');
  const [bankSampahId, setBankSampahId] = useState('');
  const [metode, setMetode] = useState<MetodeSetoran | ''>('');
  const [kategori, setKategori] = useState<KategoriSampah | ''>('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortBy, setSortBy] = useState<SortByOption>('createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrderOption>('desc');
  const [page, setPage] = useState(1);

  const [banks, setBanks] = useState<BankSampah[]>([]);
  const [items, setItems] = useState<SetoranListItem[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(DEFAULT_META);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ message: string; code?: string } | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQ(searchInput);
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    fetchBankSampahList()
      .then((list) => {
        if (active) setBanks(list);
      })
      .catch(() => {
        // Daftar bank filter bersifat opsional; abaikan jika gagal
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

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">Daftar Setoran</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Pantau pengajuan setoran warga, filter status atau bank sampah, dan buka detail verifikasi.
          </p>
        </div>
        <Link to="/setoran/baru">
          <Button icon={<Plus className="h-4 w-4" />}>Ajukan Setoran</Button>
        </Link>
      </div>

      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari kode setoran, nama warga, atau bank sampah..."
              className="pl-9"
              aria-label="Cari setoran"
            />
          </div>

          <Select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as StatusSetoran | '');
              setPage(1);
            }}
            aria-label="Filter status"
          >
            <option value="">Semua Status</option>
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {formatStatusLabel(opt)}
              </option>
            ))}
          </Select>

          <Select
            value={bankSampahId}
            onChange={(e) => {
              setBankSampahId(e.target.value);
              setPage(1);
            }}
            aria-label="Filter bank sampah"
          >
            <option value="">Semua Bank Sampah</option>
            {banks.map((b) => (
              <option key={b.id} value={String(b.id)}>
                {b.nama}
                {!b.aktif ? ' (Nonaktif)' : ''}
              </option>
            ))}
          </Select>

          <Select
            value={metode}
            onChange={(e) => {
              setMetode(e.target.value as MetodeSetoran | '');
              setPage(1);
            }}
            aria-label="Filter metode"
          >
            <option value="">Semua Metode</option>
            {METODE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {formatMetodeLabel(opt)}
              </option>
            ))}
          </Select>

          <Select
            value={kategori}
            onChange={(e) => {
              setKategori(e.target.value as KategoriSampah | '');
              setPage(1);
            }}
            aria-label="Filter kategori"
          >
            <option value="">Semua Kategori</option>
            {KATEGORI_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {formatKategoriLabel(opt)}
              </option>
            ))}
          </Select>

          <Input
            type="date"
            value={dateFrom}
            onChange={(e) => {
              setDateFrom(e.target.value);
              setPage(1);
            }}
            aria-label="Dari tanggal"
            title="Jadwal dari tanggal"
          />

          <Input
            type="date"
            value={dateTo}
            onChange={(e) => {
              setDateTo(e.target.value);
              setPage(1);
            }}
            aria-label="Sampai tanggal"
            title="Jadwal sampai tanggal"
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Urutkan:</span>
            <Select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as SortByOption);
                setPage(1);
              }}
              className="!w-auto py-1.5 text-xs"
              aria-label="Urutkan berdasarkan"
            >
              <option value="createdAt">Tanggal Pengajuan</option>
              <option value="jadwalTanggal">Jadwal Setoran</option>
              <option value="totalBeratKg">Total Berat (kg)</option>
              <option value="totalPoin">Total Poin</option>
            </Select>
            <Select
              value={sortOrder}
              onChange={(e) => {
                setSortOrder(e.target.value as SortOrderOption);
                setPage(1);
              }}
              className="!w-auto py-1.5 text-xs"
              aria-label="Arah urutan"
            >
              <option value="desc">Terbesar / Terbaru</option>
              <option value="asc">Terkecil / Terlama</option>
            </Select>
          </div>

          {hasActiveFilter && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleReset}
              icon={<RotateCcw className="h-3.5 w-3.5" />}
            >
              Reset Filter
            </Button>
          )}
        </div>
      </Card>

      <Card className="overflow-hidden">
        {loading ? (
          <TableSkeleton rows={5} columns={7} />
        ) : error ? (
          <div className="p-4">
            <ErrorState message={error.message} code={error.code} onRetry={loadList} />
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            title={hasActiveFilter ? 'Tidak ada setoran yang cocok' : 'Belum ada data setoran'}
            description={
              hasActiveFilter
                ? 'Coba ubah kata kunci pencarian atau reset filter yang aktif.'
                : 'Mulai dengan mengajukan setoran sampah daur ulang pertama.'
            }
            action={
              hasActiveFilter ? (
                <Button variant="outline" size="sm" onClick={handleReset}>
                  Reset Filter
                </Button>
              ) : (
                <Link to="/setoran/baru">
                  <Button size="sm" icon={<Plus className="h-3.5 w-3.5" />}>
                    Ajukan Setoran
                  </Button>
                </Link>
              )
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Kode</th>
                    <th className="px-4 py-3">Warga</th>
                    <th className="px-4 py-3">Bank Sampah</th>
                    <th className="px-4 py-3">Jadwal &amp; Metode</th>
                    <th className="px-4 py-3 text-right">Item / Berat</th>
                    <th className="px-4 py-3 text-right">Estimasi Poin</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((row) => (
                    <tr key={row.id} className="transition-colors hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold text-brand-700">
                        <Link to={`/setoran/${row.id}`} className="hover:underline">
                          {row.kodeSetoran}
                        </Link>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900">{row.warga.nama}</td>
                      <td className="px-4 py-3 text-slate-600">{row.bankSampah.nama}</td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="text-slate-900">{formatDateOnlyId(row.jadwalTanggal)}</div>
                        <div className="text-xs text-slate-500">{formatMetodeLabel(row.metode)}</div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="font-semibold text-slate-900">{formatKg(row.totalBeratKg)}</div>
                        <div className="text-xs text-slate-500">{row.jumlahItem} jenis</div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-medium text-slate-900">
                        {formatPoin(row.totalPoin)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <StatusBadge status={row.status} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <Link to={`/setoran/${row.id}`}>
                          <Button variant="outline" size="sm">
                            Detail
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/50 px-4 py-3 text-xs text-slate-600">
              <span>
                Halaman <strong className="text-slate-900">{meta.page}</strong> dari{' '}
                <strong className="text-slate-900">{Math.max(1, meta.totalPages)}</strong> (Total{' '}
                <strong className="text-slate-900">{meta.totalItems}</strong> setoran)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={meta.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  icon={<ChevronLeft className="h-3.5 w-3.5" />}
                >
                  Sebelumnya
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={meta.page >= meta.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Berikutnya
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
