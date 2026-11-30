# Sort Depot — Frontend

Antarmuka web untuk **Sort Depot** (Sistem Pengelolaan Setoran Sampah Daur Ulang & Kapasitas Bank Sampah) — Proyek Akhir Pemrograman Web (`ET234305`), Departemen Teknologi Informasi ITS.

- **Stack:** React 18 (Vite), TypeScript, React Router v7, Tailwind CSS v3, Fetch API
- **Repositori Backend:** *(isi tautan repo `sort-depot-backend`)*

---

## Analisis Singkat

**Sort Depot** mendigitalisasi alur setoran sampah daur ulang warga ke bank sampah dari pengajuan multi-jenis sampah (`DIAJUKAN`), verifikasi & reservasi kapasitas gudang (`DISETUJUI` / `DITOLAK`), hingga penyelesaian & penambahan poin warga (`SELESAI` / `DIBATALKAN`). Antarmuka dilengkapi **Role Switcher** (`Mode Warga` / `Mode Pengurus`) di navbar untuk mensimulasikan hak aksi dan pencatatan kolom `aktor` pada log.

### Peta Halaman (Routes)
| Route | Halaman | Fungsi Utama |
| :--- | :--- | :--- |
| `/` | Dashboard Monitoring | Ringkasan KPI, rekap status & kategori lintas seluruh halaman, keterisian kapasitas, auto-refresh 15 detik |
| `/setoran` | Daftar Setoran | Search, filter (`status`, `bankSampahId`, `metode`, `kategori`), sort, pagination |
| `/setoran/baru` & `/setoran/:id/edit` | Formulir Setoran | Input multi-item sampah dinamis, dropdown dari API, estimasi berat & poin |
| `/setoran/:id` | Detail Setoran | Rincian item, tombol aksi sesuai status & mode peran, timeline `LogSetoran` |
| `/master` | Master & Kapasitas | Khusus Mode Pengurus: CRUD master data, atur batas kapasitas, dan pengangkutan gudang |

---

## Struktur Folder

```text
src/
├── main.tsx             # Entry point + BrowserRouter
├── App.tsx              # Definisi React Router (5 halaman utama)
├── index.css            # Tailwind directives
├── types/domain.ts      # Tipe domain bersama (status, kategori, API response)
├── lib/
│   ├── api.ts           # Helper Fetch API terpusat + header X-Actor-Role
│   └── format.ts        # Format kg/poin & rumus pembulatan poin (identik dengan BE)
├── layouts/             # AppLayout + Role Switcher (Warga / Pengurus)
├── pages/               # Halaman per route (.tsx)
└── components/          # Komponen reusable
```

---

## Cara Menjalankan

```powershell
npm install
copy .env.example .env
npm run typecheck
npm run dev
```

Aplikasi berjalan di `http://localhost:5173` (pastikan `sort-depot-backend` sudah berjalan di `http://localhost:3000`).

---

## Kontribusi Anggota

| Nama | NRP | Peran |
| :--- | :--- | :--- |
| Umar | 5027251005 | BE 1 |
| Yovi Prayudya Rizky Ramadhani | 5027251107 | BE 2 |
| Muhammad Satrio Utomo | 5027251022 | FE 1 |
| Akhdan Hafiz Anugrah | 5027251094 | FE 2 |

---

## Tangkapan Layar & Bukti 3 Skenario Uji

*(Tambahkan tangkapan layar aplikasi di sini setelah integrasi selesai:)*
1. **Alur Berhasil (Positive Case):** Form pengajuan → Detail `DIAJUKAN` → `DISETUJUI` → `SELESAI` & saldo poin bertambah.
2. **Negative Case (Rollback & Aksi Ganda):** Pesan error kapasitas kurang (`SD-20261130-016`), verifikasi kapasitas item lain tetap utuh, dan penolakan klik ganda (`409`).
3. **Dashboard Sesuai Data Lintas Halaman:** Perbandingan angka rekap Dashboard dengan total data terfilter di halaman 1–4 serta pembaruan otomatis.
