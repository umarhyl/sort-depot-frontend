# Laporan QA & Verifikasi — Frontend 2 (Sort Depot)

**Tanggal Pengujian:** 2 Desember 2026  
**Branch Frontend:** `feat/fe2-dashboard-master-qa`  
**Referensi Backend:** `https://github.com/umarhyl/sort-depot-backend` (commit `dc64258` — `chore: initial backen setup`)  
**Lingkungan Uji:** Node `v24.21.0`, Vite `6.4.6` (`http://localhost:5173`), Express Backend aktual (`http://localhost:3000`), Headless Chrome (CDP)

---

> Arsip pengujian 2 Desember 2026. Role Switcher dan header X-Actor-Role telah diganti autentikasi akun. Lihat README untuk alur saat ini.

## 1. Ringkasan Eksekutif & Status Hambatan

| Kategori Pengujian | Status | Ringkasan |
| :--- | :--- | :--- |
| TypeScript (`npm run typecheck`) & Build (`npm run build`) | **PASS** | 0 error, bundle produksi berhasil dibangun dalam 2.56 detik. |
| Pengujian Fungsional UI FE 2 (Layout, Filter, Auto-Refresh 15 dtk, Role Switcher, Validasi Modal, Error State, Responsive, Kompatibilitas FE 1) | **PASS** | Seluruh pemeriksaan berjalan langsung di browser tanpa uncaught exception dan 0 px overflow di mobile. |
| Audit Endpoint Backend Aktual (`http://localhost:3000`) | **BLOCKED (BE)** | Hanya `GET /api/health` yang aktif (`200 OK`). Seluruh route bisnis (`/api/dashboard/summary`, `/api/bank-sampah`, `/api/jenis-sampah`, `/api/warga`, `/api/kapasitas`, `/api/setoran`, `/api/options/setoran-form`) mengembalikan `404 ROUTE_NOT_FOUND` karena belum didaftarkan di `sort-depot-backend/src/app.ts`. |
| Skenario PRD 1, 2a, 2b, dan 3 (End-to-End dengan 20 data seed) | **BLOCKED (BE & FE 1)** | Menunggu implementasi route & transaksi oleh BE 1 / BE 2 serta halaman `/setoran`, `/setoran/baru`, `/setoran/:id` oleh FE 1. |

> **Catatan Integritas:** Sesuai ketentuan proyek, kode backend tidak diubah dan tidak digunakan data dummy/API palsu untuk membuat pengujian end-to-end terlihat berhasil. Seluruh status `BLOCKED` dicatat apa adanya beserta bukti request/response aktual.

---

## 2. Hasil Audit Live Endpoint Backend (`http://localhost:3000`)

Pengujian dilakukan langsung terhadap repository `sort-depot-backend` tanpa modifikasi kode:

| Method | Endpoint | HTTP Status Aktual | Response Aktual | Status |
| :--- | :--- | :---: | :--- | :---: |
| `GET` | `/api/health` | `200` | `{"data":{"service":"sort-depot-backend","status":"ok"}}` | **PASS** |
| `GET` | `/api/dashboard/summary` | `404` | `{"error":{"code":"ROUTE_NOT_FOUND","message":"Endpoint GET /api/dashboard/summary tidak ditemukan.","details":[]}}` | **BLOCKED** |
| `GET` | `/api/bank-sampah` | `404` | `{"error":{"code":"ROUTE_NOT_FOUND","message":"Endpoint GET /api/bank-sampah tidak ditemukan.","details":[]}}` | **BLOCKED** |
| `GET` | `/api/jenis-sampah` | `404` | `{"error":{"code":"ROUTE_NOT_FOUND","message":"Endpoint GET /api/jenis-sampah tidak ditemukan.","details":[]}}` | **BLOCKED** |
| `GET` | `/api/warga` | `404` | `{"error":{"code":"ROUTE_NOT_FOUND","message":"Endpoint GET /api/warga tidak ditemukan.","details":[]}}` | **BLOCKED** |
| `GET` | `/api/kapasitas` | `404` | `{"error":{"code":"ROUTE_NOT_FOUND","message":"Endpoint GET /api/kapasitas tidak ditemukan.","details":[]}}` | **BLOCKED** |
| `GET` | `/api/setoran` | `404` | `{"error":{"code":"ROUTE_NOT_FOUND","message":"Endpoint GET /api/setoran tidak ditemukan.","details":[]}}` | **BLOCKED** |
| `GET` | `/api/options/setoran-form` | `404` | `{"error":{"code":"ROUTE_NOT_FOUND","message":"Endpoint GET /api/options/setoran-form tidak ditemukan.","details":[]}}` | **BLOCKED** |

**Akar Masalah untuk Tim Backend (BE 1 & BE 2):**
- Pada `sort-depot-backend/src/app.ts` baris 25–32, seluruh pendaftaran router bisnis masih berupa komentar (`// app.use('/api/setoran', ...)` dst.) dan folder `src/routes/`, `src/controllers/`, `src/services/` masih kosong (`.gitkeep`).
- Rekomendasi catatan kontrak untuk BE 2: pastikan `GET /api/kapasitas` mengembalikan relasi bank & jenis sampah (baik flat `namaBank`/`namaJenis`/`kategori`/`sisaKg`/`persenTerisi` maupun nested `bankSampah`/`jenisSampah`; frontend FE 2 sudah siap membaca kedua bentuk tersebut secara aman).

---

## 3. Checklist Pengujian Fungsional Frontend 2 (Aktual di Browser)

| No | Item Uji | Langkah Pengujian | Hasil Aktual | Status | Bukti |
| :-: | :--- | :--- | :--- | :---: | :--- |
| 1 | Build & TypeScript | Jalankan `npm run typecheck` dan `npm run build`. | `tsc --noEmit` 0 error; `vite build` sukses (`dist/assets/index-*.js` 281.30 kB). | **PASS** | Output CLI |
| 2 | Konsumsi API & Error State Dashboard | Buka `/` dengan backend aktual menyala di `:3000`. | Request `GET /api/dashboard/summary` terkirim dengan header `X-Actor-Role: Pengurus`; UI menampilkan `ErrorState` dengan pesan backend `Endpoint GET /api/dashboard/summary tidak ditemukan.`, badge `ROUTE_NOT_FOUND`, dan tombol `Coba Lagi`. | **PASS** | `docs/screenshots/01-dashboard-monitoring.png` |
| 3 | Filter Dashboard (`status` & `bankSampahId`) | Ubah dropdown `Filter Status Setoran` menjadi `Diajukan`. | Request baru langsung terkirim ke `GET /api/dashboard/summary?status=DIAJUKAN`. | **PASS** | Network log CDP |
| 4 | Auto-Refresh 15 Detik | Tunggu 16 detik setelah filter diterapkan di halaman Dashboard. | Request polling otomatis ke `GET /api/dashboard/summary?status=DIAJUKAN` terkirim tepat setelah 15 detik (`t+15.01s`) tanpa request menumpuk; timer dibersihkan saat berpindah route. | **PASS** | Network log CDP |
| 5 | Navigasi 4 Tab Master Data | Buka `/master` pada `Mode Pengurus` dan klik tab `Bank Sampah`, `Jenis Sampah`, `Warga`, `Kapasitas Gudang`. | Keempat tab muncul, URL query `?tab=...` sinkron, dan setiap tab memanggil endpoint sesuai kontrak (`/api/bank-sampah`, `/api/jenis-sampah`, `/api/warga`, `/api/kapasitas`). | **PASS** | `docs/screenshots/02-master-bank-sampah.png`, `04-master-kapasitas-gudang.png` |
| 6 | Validasi Form Modal | Klik `Tambah Bank Sampah` → klik `Simpan Bank Sampah` tanpa mengisi field wajib. | Pesan validasi muncul per field (`Nama bank sampah wajib diisi.`, `Kecamatan wajib diisi.`, `Alamat lengkap wajib diisi.`), tidak mengirim payload kosong ke API. | **PASS** | `docs/screenshots/03-master-bank-sampah-modal-validation.png` |
| 7 | Role Switcher & Guard `/master` | Pada `/master`, klik `Mode Warga` di topbar → periksa sidebar & konten → klik `Beralih ke Mode Pengurus`. | Menu `Master & Kapasitas` tersembunyi di sidebar, konten menampilkan layar `Akses Khusus Mode Pengurus`. Saat kembali ke `Mode Pengurus`, konten terbuka dan seluruh request langsung mengirim `X-Actor-Role: Pengurus` (sinkronisasi `localStorage` diperbaiki di commit `6d00ce2`). | **PASS** | `docs/screenshots/05-role-switcher-warga-guard.png` |
| 8 | Integrasi Halaman FE 1 | Akses `/setoran`, `/setoran/baru`, `/setoran/1`. | Seluruh halaman placeholder FE 1 tampil utuh tanpa error dan file milik FE 1 tidak berubah (`git diff main` 0 perubahan). | **PASS** | DOM check CDP |
| 9 | Responsive Layout (Mobile `390×844`) | Buka `/` pada viewport mobile `390×844`. | Sidebar beralih ke drawer hamburger, kontrol filter tersusun rapi vertikal, horizontal overflow = `0 px`. | **PASS** | `docs/screenshots/06-dashboard-mobile-responsive.png` |
| 10 | Console & Runtime Exceptions | Pantau `Runtime.exceptionThrown` di seluruh alur pengujian. | `0` uncaught JavaScript exception. | **PASS** | CDP log |

---

## 4. Tiga Kelompok Skenario Pengujian PRD

### Skenario 1 — Positive Case (Alur Berhasil Setoran)
- **Status:** **BLOCKED** *(menunggu implementasi BE 1/BE 2 pada `/api/setoran*`, `/api/kapasitas`, `/api/warga` dan halaman `/setoran*` oleh FE 1)*
- **Kondisi Awal yang Dibutuhkan:** Database PostgreSQL telah dimigrasi dan di-seed (`npm run seed` menghasilkan 20 setoran, termasuk `SD-20261130-017`: 5 kg Botol Plastik PET + 3 kg Kardus Bekas di Bank Sampah Sukolilo berstatus `DIAJUKAN`).
- **Endpoint Terkait:**
  - `POST /api/setoran`
  - `POST /api/setoran/:id/approve`
  - `POST /api/setoran/:id/complete`
  - `GET /api/setoran/:id`
  - `GET /api/kapasitas?bankSampahId=1`
  - `GET /api/warga`
- **Langkah Uji (Siap Dijalankan Saat BE + FE 1 Merge):**
  1. Ajukan setoran baru (atau buka `SD-20261130-017`) berisi 5 kg Botol Plastik PET dan 3 kg Kardus Bekas di Bank Sampah Sukolilo.
  2. Pada Mode Pengurus, klik **Setujui** (`DIAJUKAN` → `DISETUJUI`), lalu cek tab `Kapasitas Gudang` di `/master`.
  3. Klik **Selesaikan** (`DISETUJUI` → `SELESAI`), lalu cek tab `Warga` di `/master` dan timeline `LogSetoran`.
- **Hasil yang Diharapkan:** Status berpindah `DIAJUKAN` → `DISETUJUI` → `SELESAI`; `terisiKg` Botol PET bertambah tepat `5 kg` dan Kardus bertambah `3 kg`; `saldoPoin` warga bertambah `Math.round(5*300) + Math.round(3*200) = 2.100 poin`; 3 entri `LogSetoran` tercatat.
- **Hasil Aktual:** `POST /api/setoran` dan `GET /api/setoran` saat ini mengembalikan `404 ROUTE_NOT_FOUND`.

---

### Skenario 2 — Negative Case

#### Bagian 2A: Kapasitas Tidak Mencukupi (Atomic Rollback)
- **Status:** **BLOCKED** *(menunggu implementasi `POST /api/setoran/:id/approve` di BE 1)*
- **Kondisi Awal yang Dibutuhkan:** Seed `SD-20261130-016` (4 kg Botol PET + 10 kg Minyak Jelantah di Bank Sampah Sukolilo), dengan sisa kapasitas Minyak Jelantah di Sukolilo hanya `4 kg` (`terisiKg = 16`, `kapasitasMaksKg = 20`, keterisian `80%` — peringatan ≥80% aktif di Dashboard & Master Kapasitas).
- **Endpoint Terkait:** `POST /api/setoran/:id/approve`, `GET /api/kapasitas?bankSampahId=1`, `GET /api/setoran/:id`.
- **Langkah Uji:**
  1. Catat nilai awal `terisiKg` Botol Plastik PET dan Minyak Jelantah di Bank Sampah Sukolilo pada `/master?tab=kapasitas`.
  2. Klik **Setujui** pada `SD-20261130-016`.
  3. Periksa response API, status setoran, kapasitas kedua jenis sampah, dan `LogSetoran`.
- **Hasil yang Diharapkan:** API mengembalikan `400 CAPACITY_EXCEEDED` dengan pesan kapasitas Minyak Jelantah tidak mencukupi; status tetap `DIAJUKAN`; `terisiKg` Botol PET tidak berubah sama sekali (rollback penuh); tidak ada log `DISETUJUI`.
- **Hasil Aktual:** Endpoint backend mengembalikan `404 ROUTE_NOT_FOUND`.

#### Bagian 2B: Aksi Ganda, Transisi Ilegal, dan Pembatalan
- **Status:** **BLOCKED** *(menunggu implementasi endpoint transisi status di BE 1)*
- **Endpoint Terkait:** `POST /api/setoran/:id/approve`, `POST /api/setoran/:id/complete`, `POST /api/setoran/:id/cancel`.
- **Langkah Uji:**
  1. Kirim ulang `POST /api/setoran/:id/approve` pada setoran yang sudah `DISETUJUI` dan `POST /api/setoran/:id/complete` pada setoran yang sudah `SELESAI`.
  2. Coba kirim `POST /api/setoran/:id/complete` langsung dari status `DIAJUKAN`.
  3. Batalkan setoran yang sudah `DISETUJUI` (`POST /api/setoran/:id/cancel` dengan `alasan`).
- **Hasil yang Diharapkan:** (1) & (2) ditolak `409 INVALID_STATUS_TRANSITION`, kapasitas dan poin tidak ganda; (3) status menjadi `DIBATALKAN` dan `terisiKg` semua item dikembalikan.
- **Hasil Aktual:** Endpoint backend mengembalikan `404 ROUTE_NOT_FOUND`.

---

### Skenario 3 — Dashboard Monitoring (Agregasi Lintas Halaman & Auto-Refresh 15 Detik)
- **Status:** **PARTIAL / BLOCKED BY BACKEND** *(Mekanisme filter query param `?status=`/`?bankSampahId=` dan polling 15 detik di sisi frontend **PASS**; verifikasi angka agregasi lintas 4 halaman seed 20 setoran **BLOCKED** menunggu `GET /api/dashboard/summary` & `GET /api/setoran` di BE 2)*
- **Endpoint Terkait:** `GET /api/dashboard/summary`, `GET /api/setoran?page=1&limit=5&bankSampahId=1`.
- **Langkah Uji:**
  1. Pastikan seed 20 setoran terisi (`limit=5` menghasilkan 4 halaman di `/setoran`).
  2. Terapkan filter `Bank Sampah Sukolilo` di `/setoran` dan di `/` (Dashboard Monitoring).
  3. Ubah status 1 setoran milik Bank Sampah Sukolilo dari tab browser lain.
  4. Tunggu mekanisme polling otomatis 15 detik pada Dashboard tanpa me-reload halaman.
- **Hasil yang Diharapkan:** Angka `totalSetoran`, `totalBeratKg`, `totalPoin`, `perStatus`, dan `perKategori` pada Dashboard cocok dengan akumulasi seluruh data terfilter lintas halaman (bukan hanya halaman 1) dan otomatis berubah saat polling 15 detik berjalan.
- **Hasil Aktual:**
  - Frontend **PASS**: Filter mengirim query param sesuai kontrak (`GET /api/dashboard/summary?status=DIAJUKAN`) dan polling otomatis terverifikasi menembak ulang endpoint setiap 15 detik.
  - Backend **BLOCKED**: `GET /api/dashboard/summary` mengembalikan `404 ROUTE_NOT_FOUND`.

---

## 5. Rencana Verifikasi Lanjutan Setelah Backend & FE 1 Selesai

Setelah tim BE 1, BE 2, dan FE 1 melakukan merge:
1. Jalankan `npx prisma migrate dev` dan `npm run seed` di `sort-depot-backend`.
2. Jalankan `npm run dev` di backend (`:3000`) dan frontend (`:5173`).
3. Eksekusi ulang Skenario 1, 2A, 2B, 3 serta fitur CRUD Master dan **Angkut Gudang** (`POST /api/kapasitas/:id/angkut`), lalu perbarui status tabel di dokumen ini dan tambahkan screenshot kondisi data terisi ke `docs/screenshots/`.
