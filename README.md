# Sort Depot — Frontend

Antarmuka web untuk **Sort Depot** — *Sistem Pengelolaan Setoran Sampah Daur Ulang & Kapasitas Bank Sampah*, Final Project mata kuliah **Pemrograman Web (`ET234305`)**, Semester 3, Departemen Teknologi Informasi ITS.

- **Repositori Frontend:** [https://github.com/umarhyl/sort-depot-frontend](https://github.com/umarhyl/sort-depot-frontend)
- **Repositori Backend:** [https://github.com/umarhyl/sort-depot-backend](https://github.com/umarhyl/sort-depot-backend)
- **Laporan QA Lengkap:** [docs/QA_FE2.md](./docs/QA_FE2.md)

---

## Deskripsi Proyek

**Sort Depot** mendigitalisasi proses bisnis pengelolaan setoran sampah terpilah secara menyeluruh:
1. **Warga (Penyetor)** mengajukan setoran sampah multi-jenis sekaligus, memilih metode antar/jemput, dan memantau status serta akumulasi poin.
2. **Pengurus Bank Sampah** mengelola data master (Bank Sampah, Jenis Sampah, Warga), memantau dan mengatur batas kapasitas gudang, mencatat pengangkutan sampah ke pengepul (`Angkut`), memverifikasi setoran secara atomik, dan memantau operasional secara real-time melalui **Dashboard Monitoring**.

MVP menggunakan **Role Switcher** (`Mode Warga` / `Mode Pengurus`) di topbar yang menyinkronkan peran melalui React Router `useOutletContext` dan mengirim header `X-Actor-Role` pada setiap request API.

---

## Fitur Aplikasi

### Fitur FE 2 (Dashboard Monitoring, Master Data & Kapasitas)
- **Dashboard Monitoring (`/`)**
  - 4 kartu KPI berbasis agregasi seluruh data terfilter lintas halaman (`Total Setoran`, `Total Berat Sampah`, `Total Poin`, `Menunggu Verifikasi`).
  - Rekap distribusi setoran per 5 status (`DIAJUKAN`, `DISETUJUI`, `SELESAI`, `DITOLAK`, `DIBATALKAN`).
  - Visualisasi rekap berat (kg) dan poin per kategori sampah (`PLASTIK`, `KERTAS`, `LOGAM`, `KACA`, `MINYAK_JELANTAH`, `ELEKTRONIK`).
  - Pemantauan keterisian kapasitas gudang per bank sampah dengan progress bar dan **peringatan visual otomatis jika keterisian ≥80%**.
  - Filter `bankSampahId` dan `status`, tombol reset, tombol perbarui manual, **auto-refresh otomatis setiap 15 detik** (anti request menumpuk + cleanup saat unmount), serta timestamp pembaruan terakhir.
  - Loading skeleton, empty state, dan error state dengan tombol retry.
- **Master Data & Kapasitas (`/master` — Khusus Mode Pengurus)**
  - Guard akses peran: menampilkan layar pembatasan akses saat `Mode Warga` aktif dan menyembunyikan menu administrasi di sidebar.
  - **Tab Bank Sampah:** CRUD lengkap, pencarian, filter status aktif/nonaktif, quick toggle `aktif`, validasi form, dan konfirmasi hapus.
  - **Tab Jenis Sampah:** CRUD lengkap, filter kategori, tarif `poinPerKg` (bilangan bulat positif), validasi form, dan konfirmasi hapus.
  - **Tab Warga:** CRUD lengkap, pencarian, validasi nomor telepon unik, tampilan `saldoPoin` read-only dari backend, dan konfirmasi hapus.
  - **Tab Kapasitas Gudang & Fitur Angkut:** ringkasan slot, filter bank sampah & filter peringatan ≥80%, tambah slot kapasitas (`POST /api/kapasitas`), atur kapasitas maksimum (`PUT /api/kapasitas/:id` dengan validasi `kapasitasMaksKg >= terisiKg`), serta modal **Angkut / Kosongkan** (`POST /api/kapasitas/:id/angkut`) dengan isi cepat (`50%` / `Kosongkan Semua`), validasi `0 < beratAngkutKg <= terisiKg`, konfirmasi dua tahap sebelum kirim, dan refresh otomatis dari backend.

### Fitur FE 1 (Alur Setoran)
- **Daftar Setoran (`/setoran`):** pencarian (`q`), filter multi-kriteria, pengurutan, dan pagination.
- **Formulir Setoran (`/setoran/baru` & `/setoran/:id/edit`):** input multi-item sampah dinamis dengan dropdown API dan estimasi poin (`Math.round`).
- **Detail Setoran (`/setoran/:id`):** rincian item, tombol transisi status sesuai peran, dan timeline `LogSetoran`.

---

## Teknologi yang Digunakan

| Lapisan | Teknologi & Versi |
| :--- | :--- |
| Framework UI | React `18.3.1` + TypeScript `5.7.3` |
| Build Tool | Vite `6.0.7` |
| Routing | React Router `7.18.5` |
| Styling | Tailwind CSS `3.4.17` + PostCSS + Autoprefixer |
| Ikon | Lucide React `1.16.0` |
| HTTP Client | Native Fetch API (`src/lib/api.ts`) |
| Backend (Terpisah) | Express 4 + Prisma 6 + PostgreSQL (`sort-depot-backend`) |

---

## Struktur Folder Aktual

```text
sort-depot-frontend/
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
├── .env.example
├── docs/
│   ├── QA_FE2.md                           # Laporan & checklist pengujian QA FE 2
│   └── screenshots/                        # Tangkapan layar aplikasi berjalan
└── src/
    ├── main.tsx                            # Entry point + BrowserRouter
    ├── App.tsx                             # Definisi route React Router
    ├── index.css                           # Design tokens CSS & Tailwind directives
    ├── types/
    │   └── domain.ts                       # Tipe domain bersama, entity master, & dashboard
    ├── lib/
    │   ├── api.ts                          # Helper Fetch API terpusat + header X-Actor-Role
    │   ├── fe2Api.ts                       # Service API FE 2 (Dashboard, Master, Kapasitas, Angkut)
    │   └── format.ts                       # Formatter kg, poin, persen, waktu, label status/kategori
    ├── layouts/
    │   └── AppLayout.tsx                   # Sidebar desktop, mobile drawer, topbar, Role Switcher
    ├── components/
    │   ├── ui/                             # Design system reusable (Button, Badge, Card, Modal, Form, CapacityBar, Toast, StateBlocks)
    │   ├── dashboard/                      # KpiCard, StatusBreakdown, CategoryChart, CapacityMonitor, DashboardFilterBar
    │   └── master/                         # BankSampahTab, JenisSampahTab, WargaTab, KapasitasTab, AngkutModal
    └── pages/
        ├── DashboardPage.tsx               # Route / (FE 2)
        ├── MasterDataPage.tsx              # Route /master (FE 2)
        ├── SetoranListPage.tsx             # Route /setoran (FE 1)
        ├── SetoranFormPage.tsx             # Route /setoran/baru & /setoran/:id/edit (FE 1)
        └── SetoranDetailPage.tsx           # Route /setoran/:id (FE 1)
```

---

## Persyaratan & Cara Menjalankan

### Persyaratan
- **Node.js** versi 18+ (teruji pada Node `v24.21.0` & npm `12.2.1`)
- **Backend `sort-depot-backend`** berjalan secara lokal di `http://localhost:3000` (dengan PostgreSQL aktif & sudah di-seed)

### Instalasi & Konfigurasi Environment

```powershell
# 1. Masuk ke folder repository frontend
cd sort-depot-frontend

# 2. Instal dependency
npm install

# 3. Salin file environment contoh
copy .env.example .env
```

Isi file `.env`:
```env
VITE_API_URL=http://localhost:3000/api
```

### Menjalankan Aplikasi

```powershell
# Pemeriksaan TypeScript
npm run typecheck

# Menjalankan server development (http://localhost:5173)
npm run dev

# Membangun bundle produksi (tsc --noEmit && vite build)
npm run build
```

Pastikan backend (`sort-depot-backend`) aktif di `http://localhost:3000` (cek `http://localhost:3000/api/health`).

---

## Integrasi API

Seluruh permintaan HTTP menggunakan native Fetch API melalui `src/lib/api.ts` (base URL `VITE_API_URL`, header otomatis `X-Actor-Role: Warga | Pengurus`) dan service khusus FE 2 di `src/lib/fe2Api.ts`, mengikuti `API_CONTRACT.md` pada `sort-depot-backend`:

| Fitur FE 2 | Method & Endpoint | Keterangan |
| :--- | :--- | :--- |
| Dashboard Monitoring | `GET /api/dashboard/summary` | Mendukung query `?bankSampahId=...&status=...`; mengembalikan `ringkasan`, `perStatus`, `perKategori`, `kapasitasBank`, `updatedAt`. |
| Master Bank Sampah | `GET / POST / PUT / DELETE /api/bank-sampah` | CRUD lokasi bank sampah dan toggle status `aktif`. |
| Master Jenis Sampah | `GET / POST / PUT / DELETE /api/jenis-sampah` | CRUD jenis sampah, enum `kategori`, dan tarif `poinPerKg`. |
| Master Warga | `GET / POST / PUT / DELETE /api/warga` | CRUD data warga (`noTelepon` unik); hapus ditolak `409` jika masih memiliki setoran. |
| Master Kapasitas | `GET / POST / PUT /api/kapasitas` | Daftar & pengaturan `kapasitasMaksKg` (validasi `kapasitasMaksKg >= terisiKg`). |
| Pengangkutan Gudang | `POST /api/kapasitas/:id/angkut` | Body `{ "beratAngkutKg": number }`; validasi `0 < beratAngkutKg <= terisiKg`, pengurangan `terisiKg` dilakukan atomik oleh backend. |

Format respons mengikuti kontrak backend:
- Sukses: `{ "data": ..., "meta": { ... } }`
- Error: `{ "error": { "code": "...", "message": "...", "details": [...] } }`

---

## Pembagian Tugas & Kontribusi Anggota

| Nama | NRP | Peran | Tanggung Jawab Utama |
| :--- | :--- | :---: | :--- |
| Umar | 5027251005 | **BE 1** | Skema Prisma, migrasi + `CHECK` constraint, seed 20 setoran, transaksi atomik (`approve`, `reject`, `complete`, `cancel`, `angkut`), automated test |
| Yovi Prayudya Rizky Ramadhani | 5027251107 | **BE 2** | CRUD master data, `GET /api/setoran` (search/filter/sort/pagination), dropdown options, `GET /api/dashboard/summary` |
| Muhammad Satrio Utomo | 5027251022 | **FE 1** | Halaman Daftar Setoran (`/setoran`), Formulir Setoran multi-item (`/setoran/baru`, `/setoran/:id/edit`), Detail Setoran (`/setoran/:id`) |
| Akhdan Hafiz Anugrah | 5027251094 | **FE 2** | Design system & layout, Dashboard Monitoring (filter & auto-refresh 15 dtk), Master Data & Kapasitas (+ fitur Angkut), QA 3 skenario PRD, README & screenshot |

---

## Skenario Pengujian & Hasil Aktual

Ringkasan eksekusi QA per **2 Desember 2026** terhadap aplikasi berjalan (`http://localhost:5173`) dan backend aktual `sort-depot-backend` (`commit dc64258` di `http://localhost:3000`). Detail lengkap tersedia di [docs/QA_FE2.md](./docs/QA_FE2.md).

| Kelompok Uji | Status | Hasil Aktual |
| :--- | :---: | :--- |
| **Build & Typecheck (`tsc --noEmit` & `vite build`)** | **PASS** | 0 error TypeScript; production bundle berhasil dibangun. |
| **Fungsional UI FE 2 (Layout, Filter Query, Polling 15 dtk, 4 Tab Master, Validasi Modal, Role Switcher, Error State, Mobile Responsive, Integrasi Route FE 1)** | **PASS** | Terverifikasi langsung di Chrome (CDP) dengan 0 uncaught exception, polling 15 dtk terpicu otomatis, dan 0 px horizontal overflow pada viewport mobile `390×844`. |
| **Skenario 1 — Positive Case** (5 kg Botol PET + 3 kg Kardus di Sukolilo: `DIAJUKAN` → `DISETUJUI` → `SELESAI`) | **BLOCKED** | Backend `sort-depot-backend/main` baru mengaktifkan `GET /api/health` (`200 OK`); `/api/setoran*`, `/api/kapasitas`, `/api/warga` masih mengembalikan `404 ROUTE_NOT_FOUND`, dan halaman `/setoran*` FE 1 masih berupa placeholder. |
| **Skenario 2a & 2b — Negative Case** (Rollback kapasitas kurang `400`, aksi ganda / transisi ilegal `409`, pembatalan `DISETUJUI` → `DIBATALKAN`) | **BLOCKED** | Menunggu implementasi endpoint transaksi status di BE 1 dan halaman detail setoran di FE 1. |
| **Skenario 3 — Dashboard Agregasi Lintas Halaman & Polling 15 Detik** (Seed 20 setoran, `limit=5` / 4 halaman, filter Sukolilo) | **PARTIAL / BLOCKED** | Mekanisme filter query (`?status=DIAJUKAN`) dan polling otomatis 15 detik di FE 2 **PASS**; verifikasi agregasi 20 data seed **BLOCKED** menunggu `GET /api/dashboard/summary` & `GET /api/setoran` di BE 2. |

---

## Tangkapan Layar Aplikasi (Aktual)

> Seluruh tangkapan layar di bawah diambil langsung dari aplikasi yang berjalan di `http://localhost:5173` terhubung ke `sort-depot-backend` (`http://localhost:3000`). Karena route bisnis backend belum didaftarkan di `main`, tangkapan layar secara jujur memperlihatkan integrasi request API dan penanganan `ErrorState` (`ROUTE_NOT_FOUND`) dari backend aktual, validasi modal, Role Switcher, dan layout responsif. Tangkapan layar dengan data terisi akan ditambahkan setelah BE 1 & BE 2 selesai merge.

### 1. Dashboard Monitoring — Filter, Auto-Refresh 15 Detik & Live Error Handling
![Dashboard Monitoring](./docs/screenshots/01-dashboard-monitoring.png)

### 2. Master Data — Navigasi 4 Tab & Bank Sampah
![Master Bank Sampah](./docs/screenshots/02-master-bank-sampah.png)

### 3. Master Data — Modal Tambah Bank Sampah & Validasi Input
![Modal Validasi Bank Sampah](./docs/screenshots/03-master-bank-sampah-modal-validation.png)

### 4. Master Data — Tab Kapasitas Gudang & Pengangkutan
![Master Kapasitas Gudang](./docs/screenshots/04-master-kapasitas-gudang.png)

### 5. Role Switcher — Pembatasan Akses Mode Warga pada `/master`
![Role Switcher Guard Mode Warga](./docs/screenshots/05-role-switcher-warga-guard.png)

### 6. Tampilan Mobile Responsive (`390×844`)
![Dashboard Mobile Responsive](./docs/screenshots/06-dashboard-mobile-responsive.png)
