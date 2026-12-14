# Sort Depot: Frontend

Antarmuka web untuk **Sort Depot** (Sistem Pengelolaan Setoran Sampah Daur Ulang & Kapasitas Bank Sampah), proyek akhir mata kuliah **Pemrograman Web (`ET234305`)**, Semester 3, Departemen Teknologi Informasi ITS.

- **Repositori Frontend:** [https://github.com/umarhyl/sort-depot-frontend](https://github.com/umarhyl/sort-depot-frontend)
- **Repositori Backend:** [https://github.com/umarhyl/sort-depot-backend](https://github.com/umarhyl/sort-depot-backend)
- **Spesifikasi Desain:** [DESIGN.md](./DESIGN.md)

---

## Deskripsi Proyek

**Sort Depot** mendigitalisasi alur operasional bank sampah terpilah secara utuh:
1. **Warga (Penyetor):** mengajukan setoran multi-jenis sampah sekaligus, memilih metode antar sendiri atau jemput kurir, memantau progres status tiket, dan melihat saldo poin.
2. **Pengurus Bank Sampah:** mengelola data master (Bank Sampah, Jenis Sampah, Warga), memantau dan mengatur batas kapasitas gudang, mencatat pengangkutan sampah ke pengepul (`Angkut`), memverifikasi setoran secara atomik, dan memantau antrean serta keterisian gudang secara berkala.

Peran mengikuti akun yang masuk melalui /login. Warga dapat mendaftar sendiri. Pengurus mengelola master data dan verifikasi.

---

## Sistem Desain: Kertas Kerja Depot

Antarmuka memakai sistem desain [DESIGN.md](./DESIGN.md) yang terinspirasi dari buku catatan timbang dan tiket setoran gudang:
- **Tema Ganda Terverifikasi WCAG AA:** mode terang **Kertas Timbang** (`#F4F1EA` / `#FCFBF8`, Forest Moss `#1B5E42`, Copper `#9A4208`) dan mode gelap **Shift Malam Gudang** (`#141513` / `#1D1F1C`), lengkap dengan tombol pengalih tema tersimpan di `localStorage`.
- **Tipografi & Ikon:** `Bricolage Grotesque` (heading), `IBM Plex Sans` (teks UI), `IBM Plex Mono` (kode tiket `SD-YYYYMMDD-NNN`, berat kg, dan poin tabular), serta ikon `@phosphor-icons/react`.
- **Navigasi & Responsif:** floating island top navigation pada desktop, menu drawer seluler, floating pill bottom dock dengan safe-area inset, reflow kartu seluler untuk seluruh tabel data, target sentuh >=44px di seluler, skip link ke konten utama, dan fokus keyboard `:focus-visible` di kedua tema.

---

## Fitur Aplikasi

### Pantauan Operasional (`/`)
- **Tindak Lanjut Operasional & Buku Timbang (tata letak asimetris 8/4):** menyoroti dua keputusan utama terlebih dahulu (jumlah antrean `DIAJUKAN` dan jumlah silo gudang `>=80%`), berdampingan dengan panel Forest Moss **Buku Timbang Terfilter** berisi rekap total transaksi, total berat (kg), dan total poin lintas halaman.
- **Denah Silo & Kapasitas Gudang:** pengelompokan per bank sampah dengan indikator silo vertikal yang diurutkan dari keterisian tertinggi, peringatan visual saat terisi `>=80%` atau kritis (`>=95%`), dan tautan langsung ke pengangkutan.
- **Analitik Transaksi:** sebaran 5 status (`DIAJUKAN`, `DISETUJUI`, `SELESAI`, `DITOLAK`, `DIBATALKAN`) dan perbandingan berat per 6 kategori sampah.
- **Sinkronisasi Berkala:** filter `bankSampahId` dan `status`, tombol `Reset`, `Perbarui`, dan **auto-refresh setiap 30 detik** dengan tombol jeda/lanjutkan. Pembaruan otomatis dilewati saat tab tersembunyi.

### Alur Setoran (`/setoran`, `/setoran/baru`, `/setoran/:id/edit`, `/setoran/:id`)
- **Daftar Setoran (`/setoran`):** tab filter cepat status, pencarian debounce (`q`), filter lanjutan (metode, kategori, rentang tanggal), pengurutan, pagination, dan reflow kartu pada layar kecil.
- **Formulir Setoran (`/setoran/baru` & `/setoran/:id/edit`):** input multi-item sampah dinamis dengan sisa kapasitas dari API, validasi duplikat item, serta panel sticky **Tiket Timbang (Estimasi)** dengan rumus pembulatan identik backend (`Math.round`).
- **Rincian Tiket Setoran (`/setoran/:id`):** kode tiket + barcode deterministik + stempel status (`TicketStamp`), progres siklus 3 tahap, tombol transisi status sesuai peran (`Setujui`, `Tolak`, `Selesaikan`, `Batalkan`, `Ubah`, `Hapus`), modal alasan wajib untuk Tolak/Batal, dan timeline `LogSetoran`.

### Master Data & Kapasitas (`/master`, Khusus Mode Pengurus)
- Menu master hanya tersedia bagi pengurus.
- **Bank Sampah:** CRUD lengkap, pencarian, filter aktif/nonaktif, dan quick toggle `aktif`.
- **Jenis Sampah:** CRUD lengkap, filter kategori, dan tarif `poinPerKg` (snapshot pada transaksi baru).
- **Warga:** CRUD lengkap, validasi nomor telepon unik, dan tampilan `saldoPoin` otomatis dari backend.
- **Kapasitas Gudang & Pengangkutan:** ringkasan slot, filter bank sampah & filter peringatan `>=80%`, tambah slot kapasitas, atur batas maksimum (`kapasitasMaksKg >= terisiKg`), dan catat pengangkutan stok fisik (`terisiKg - reservasiKg`) melalui `POST /api/kapasitas/:id/angkut`.

---

## Teknologi yang Digunakan

| Lapisan | Teknologi & Versi |
| :--- | :--- |
| Framework UI | React `18.3.1` + TypeScript `5.7.3` |
| Build Tool | Vite `6.0.7` |
| Routing | React Router `7.18.5` |
| Styling | Tailwind CSS `3.4.17` + PostCSS + Autoprefixer |
| Ikon | Phosphor Icons (`@phosphor-icons/react`) |
| HTTP Client | Native Fetch API (`src/lib/api.ts`) |
| Backend (Terpisah) | Express 4 + Prisma 6 + PostgreSQL lokal (`sort-depot-backend`) |

---

## Struktur Folder Aktual

```text
sort-depot-frontend/
├── DESIGN.md                               # Spesifikasi sistem desain Kertas Kerja Depot
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
├── .env.example
├── docs/
│   └── screenshots/                        # Folder tangkapan layar aplikasi & bukti uji
├── test/
│   └── helpers.test.ts                     # Unit test helper format & API (node --test)
└── src/
    ├── main.tsx                            # Entry point + BrowserRouter
    ├── App.tsx                             # Definisi route React Router
    ├── index.css                           # Token CSS Light/Dark, base cursor & focus rules
    ├── types/
    │   └── domain.ts                       # Tipe domain bersama, entity master, & dashboard
    ├── lib/
    │   ├── api.ts                          # Helper Fetch API terpusat dengan cookie sesi
    │   ├── authContext.tsx                 # Status akun dan sesi
    │   ├── fe2Api.ts                       # Service API Dashboard, Master, Kapasitas, Angkut
    │   ├── setoranApi.ts                   # Service API Setoran CRUD & transisi status
    │   └── format.ts                       # Formatter kg, poin, persen, tanggal, label
    ├── layouts/
    │   └── AppLayout.tsx                   # Floating island topbar, drawer/dock seluler, tema dan profil akun
    ├── components/
    │   ├── layout/                         # LivingBackdrop
    │   ├── ui/                             # Button, Badge, Card, Modal, FormControls, CapacityBar/Silo, TicketStamp, Toast, StateBlocks
    │   ├── dashboard/                      # DashboardFilterBar, CapacityMonitor, StatusBreakdown, CategoryChart
    │   └── master/                         # BankSampahTab, JenisSampahTab, WargaTab, KapasitasTab, AngkutModal
    └── pages/
        ├── LoginPage.tsx                   # Route /login, login & daftar warga
        ├── DashboardPage.tsx               # Route /
        ├── SetoranListPage.tsx             # Route /setoran
        ├── SetoranFormPage.tsx             # Route /setoran/baru & /setoran/:id/edit
        ├── SetoranDetailPage.tsx           # Route /setoran/:id
        └── MasterDataPage.tsx              # Route /master
```

---

## Persyaratan & Cara Menjalankan

### Persyaratan
- **Node.js** versi `22.18+` atau `24+`
- **Backend `sort-depot-backend`** berjalan di `http://localhost:3000`, terhubung ke PostgreSQL lokal dan sudah dimigrasi dengan `npm run db:setup`. Jika membutuhkan data demo, jalankan `npm run seed:demo` secara terpisah sesuai petunjuk README backend.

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

Pastikan backend aktif di `http://localhost:3000/api/health` dan koneksi PostgreSQL aktif di `http://localhost:3000/api/health/db`.

Setelah seed demo, masuk sebagai pengurus dengan `pengurus@sortdepot.id` / `pengurus123`, atau sebagai warga dengan `budi@sortdepot.id` atau `siti@sortdepot.id` / `warga123`. Kredensial ini hanya untuk demo/tes. Warga juga dapat membuat akun melalui halaman login.

---

## Integrasi API

Untuk produksi, gunakan `VITE_API_URL=/api` dan teruskan /api ke Express lewat reverse proxy HTTPS pada host frontend. Cookie sesi SameSite=Lax memerlukan frontend dan API pada situs yang sama.

Seluruh request HTTP memakai Fetch API lewat `src/lib/api.ts` (base URL `VITE_API_URL`, cookie sesi), mengikuti kontrak pada `sort-depot-backend/API_CONTRACT.md`:

| Fitur | Method & Endpoint | Keterangan |
| :--- | :--- | :--- |
| Akun | `POST /api/auth/{login,register,logout}`, `GET /api/auth/me` | Registrasi warga, login, logout, dan pemeriksaan sesi. |
| Dashboard Monitoring | `GET /api/dashboard/summary` | Query `?bankSampahId=...&status=...`; agregasi lintas halaman. |
| Setoran & Transisi | `GET/POST/PUT/DELETE /api/setoran`, `POST /api/setoran/:id/{approve,reject,complete,cancel}` | Pencarian, filter, pagination, dan transisi atomik dengan rollback kapasitas. |
| Opsi Formulir | `GET /api/options/setoran-form` | Daftar warga, bank aktif, dan jenis sampah beserta sisa kapasitas gudang. |
| Master Data | `GET/POST/PUT/DELETE /api/{bank-sampah,jenis-sampah,warga}` | CRUD master dengan proteksi relasi (`409`). |
| Kapasitas & Angkut | `GET/POST/PUT /api/kapasitas`, `POST /api/kapasitas/:id/angkut` | Pengaturan batas maks dan pengosongan `terisiKg` secara atomik. |

---

## Pembagian Tugas & Kontribusi Anggota

| Nama | NRP | Peran | Tanggung Jawab Utama |
| :--- | :--- | :---: | :--- |
| Umar | 5027251005 | **BE 1** | Skema Prisma, migrasi + `CHECK` constraint, seed 20 setoran, transaksi atomik (`approve`, `reject`, `complete`, `cancel`, `angkut`), konfigurasi PostgreSQL, automated test |
| Yovi Prayudya Rizky Ramadhani | 5027251107 | **BE 2** | CRUD master data, `GET /api/setoran` (search/filter/sort/pagination), dropdown options, `GET /api/dashboard/summary` |
| Muhammad Satrio Utomo | 5027251022 | **FE 1** | Halaman Daftar Setoran (`/setoran`), Formulir Setoran multi-item (`/setoran/baru`, `/setoran/:id/edit`), Detail Setoran (`/setoran/:id`) |
| Akhdan Hafiz Anugrah | 5027251094 | **FE 2** | Design system & layout, Dashboard Monitoring (filter & auto-refresh 30 dtk), Master Data & Kapasitas (+ fitur Angkut), QA & dokumentasi |

---

## Catatan Pengujian

Hasil berikut adalah catatan pengujian sebelumnya, bukan jaminan kondisi lingkungan saat ini. Jalankan `npm test` dan `npm run build` di frontend serta tes backend sesuai README backend untuk memverifikasi ulang.

| Kelompok Uji | Status | Hasil Aktual |
| :--- | :---: | :--- |
| **Frontend Typecheck & Production Build (`npm run build`)** | **PASS** | Pemeriksaan TypeScript dan build Vite pernah berhasil. |
| **Kontras WCAG AA (Light & Dark Mode)** | **PASS** | Seluruh 23 pasangan teks terverifikasi >= 6.24:1 dan batas kontrol >= 3.34:1 melalui `contrast-check.py`. |
| **Skenario 1: Positive Case (`DIAJUKAN` -> `DISETUJUI` -> `SELESAI`)** | **PASS** | Terverifikasi pada automated test backend (`npm test`) langsung terhadap Neon PostgreSQL; kapasitas & saldo poin sinkron dengan 3 log audit. |
| **Skenario 2a & 2b: Negative Case (Rollback, Idempotency, Race Condition, Cancel & Angkut)** | **PASS** | Terverifikasi di Neon: kapasitas kurang rollback penuh (`400 CAPACITY_EXCEEDED`), aksi ganda & transisi ilegal ditolak (`409`), pembatalan mengembalikan kapasitas, dan pengangkutan mengurangi `terisiKg`. |
| **Skenario 3: Agregasi Dashboard Lintas Halaman** | **PASS** | Terverifikasi di Neon: angka `GET /api/dashboard/summary` cocok dengan akumulasi seluruh halaman `GET /api/setoran` terfilter. |

---

## Contoh Tangkapan Layar UI

Seluruh tangkapan layar berikut diambil langsung dari antarmuka terbaru **Sort Depot** yang terhubung ke `sort-depot-backend` dan PostgreSQL (resolusi 2x Retina HD).

### 1. Halaman Login — Mode Terang (`/login`)
![Halaman Login Mode Terang](./docs/screenshots/00-login-light.png)

### 2. Halaman Login — Mode Gelap (`/login`)
![Halaman Login Mode Gelap](./docs/screenshots/00-login-dark.png)

### 3. Pantauan Operasional — Mode Terang: Kertas Timbang (`/`)
![Pantauan Operasional Light Mode](./docs/screenshots/01-dashboard-monitoring.png)

### 4. Pantauan Operasional — Mode Gelap: Shift Malam Gudang (`/`)
![Pantauan Operasional Dark Mode](./docs/screenshots/02-dashboard-dark-mode.png)

### 5. Daftar Setoran — Filter Status, Pencarian & Pagination (`/setoran`)
![Daftar Setoran](./docs/screenshots/03-daftar-setoran.png)

### 6. Formulir Setoran Multi-Item & Tiket Timbang Estimasi (`/setoran/baru`)
![Formulir Setoran & Tiket Timbang](./docs/screenshots/04-form-setoran-tiket.png)

### 7. Rincian Tiket Setoran, Siklus Status & Riwayat Log Audit (`/setoran/:id`)
![Detail Setoran & Log Audit](./docs/screenshots/05-detail-setoran-log.png)

### 8. Master Data — Daftar Bank Sampah (`/master`)
![Master Data Bank Sampah](./docs/screenshots/06a-master-bank-sampah.png)

### 9. Master Data — Kapasitas Gudang & Pengangkutan (`/master`)
![Master Kapasitas Gudang](./docs/screenshots/06-master-kapasitas-angkut.png)

### 10. Tampilan Seluler Responsif (`390x844` + Bottom Dock)
![Tampilan Seluler Responsif](./docs/screenshots/07-mobile-responsive.png)
