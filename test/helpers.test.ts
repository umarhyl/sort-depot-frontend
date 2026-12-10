import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBarcodeBars,
  calcSubtotalPoin,
  computeCapacityMetrics,
  getLocalTodayYmd,
  getVisiblePages,
} from '../src/lib/format.ts';
import {
  ApiError,
  extractApiError,
  getActiveRole,
  setActiveRole,
} from '../src/lib/api.ts';

test('calcSubtotalPoin membulatkan poin sesuai rumus backend', () => {
  assert.equal(calcSubtotalPoin(5, 300), 1500);
  assert.equal(calcSubtotalPoin('1.25', 150), 188);
  assert.equal(calcSubtotalPoin('', 300), 0);
});

test('getLocalTodayYmd menggunakan tanggal kalender lokal, bukan UTC', () => {
  const earlyMorningLocal = new Date(2026, 11, 10, 0, 30, 0);
  assert.equal(getLocalTodayYmd(earlyMorningLocal), '2026-12-10');
});

test('computeCapacityMetrics menghitung sisa, persen, dan ambang peringatan dengan benar', () => {
  assert.deepEqual(computeCapacityMetrics(0, 0), {
    maks: 0,
    terisi: 0,
    sisaKg: 0,
    pct: 0,
    isCritical: false,
    isWarning: false,
  });

  const normal = computeCapacityMetrics(15, 100);
  assert.equal(normal.sisaKg, 85);
  assert.equal(normal.pct, 15);
  assert.equal(normal.isWarning, false);
  assert.equal(normal.isCritical, false);

  const warning = computeCapacityMetrics(16, 20);
  assert.equal(warning.pct, 80);
  assert.equal(warning.isWarning, true);
  assert.equal(warning.isCritical, false);

  const critical = computeCapacityMetrics(19, 20);
  assert.equal(critical.pct, 95);
  assert.equal(critical.isWarning, true);
  assert.equal(critical.isCritical, true);

  const over = computeCapacityMetrics(25, 20);
  assert.equal(over.sisaKg, 0);
});

test('getVisiblePages membatasi jumlah tombol halaman untuk total besar', () => {
  assert.deepEqual(getVisiblePages(1, 5), [1, 2, 3, 4, 5]);
  assert.deepEqual(getVisiblePages(1, 100), [1, 2, 'ellipsis', 100]);
  assert.deepEqual(getVisiblePages(50, 100), [1, 'ellipsis', 49, 50, 51, 'ellipsis', 100]);
  assert.deepEqual(getVisiblePages(100, 100), [1, 'ellipsis', 99, 100]);
});

test('extractApiError menormalkan ApiError, network TypeError, Error, dan unknown', () => {
  assert.deepEqual(extractApiError(new ApiError(409, 'CONFLICT', 'Duplikat')), {
    message: 'Duplikat',
    code: 'CONFLICT',
    status: 409,
  });

  const netErr = extractApiError(new TypeError('Failed to fetch'));
  assert.equal(netErr.code, 'NETWORK_ERROR');

  assert.deepEqual(extractApiError(new Error('Lainnya')), { message: 'Lainnya' });
  assert.deepEqual(extractApiError('raw'), {
    message: 'Terjadi kesalahan yang tidak diketahui.',
  });
});

test('getActiveRole & setActiveRole aman saat localStorage normal maupun diblokir', () => {
  const originalStorage = globalThis.localStorage;
  try {
    const store = new Map<string, string>();
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => {
          store.set(k, v);
        },
      },
    });
    assert.equal(getActiveRole(), 'PENGURUS');
    setActiveRole('WARGA');
    assert.equal(getActiveRole(), 'WARGA');

    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        getItem: () => {
          throw new Error('SecurityError');
        },
        setItem: () => {
          throw new Error('SecurityError');
        },
      },
    });
    assert.doesNotThrow(() => setActiveRole('WARGA'));
    assert.equal(getActiveRole(), 'PENGURUS');
  } finally {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: originalStorage,
    });
  }
});

test('buildBarcodeBars menghasilkan pola batang deterministik dengan offset x meningkat', () => {
  const barsA1 = buildBarcodeBars('SD-20261130-020');
  const barsA2 = buildBarcodeBars('SD-20261130-020');
  const barsB = buildBarcodeBars('SD-20261130-021');

  assert.deepEqual(barsA1, barsA2);
  assert.ok(barsA1.length > 0);
  assert.notDeepEqual(barsA1, barsB);

  for (let i = 0; i < barsA1.length; i += 1) {
    assert.ok(barsA1[i].width > 0);
    if (i > 0) {
      assert.ok(barsA1[i].x > barsA1[i - 1].x);
    }
  }
});
