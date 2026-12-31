# Kitab Suci AI — Peta Besar Proyek Admin Stock (`admin-gudang`)

> Dokumentasi ini dirancang agar **selalu terbaca oleh AI manapun** meskipun sesi chat hilang, akun berganti, atau berpindah perangkat — seluruh sumber kebenaran berada langsung di dalam repositori git (`AGENTS.md` + `.ai/`).
>
> **Aturan Single Source of Truth**: File ini **tidak** mengulang detail fitur. Aturan global ada di [`../AGENTS.md`](../AGENTS.md), detail masing-masing fitur ada di folder [`./features/`](./features/), dan pertanyaan pemilik proyek ada di folder [`./questions/`](./questions/).

---

## 1. Gambaran Singkat & Tech Stack

**Admin Stock** adalah aplikasi web internal untuk **manajemen inventaris gudang, monitoring pengadaan barang (SPB / PO / Surat Jalan), analitik cakupan BQ, dan pemantauan progress pekerjaan proyek**.

- **Frontend**: React 18, TypeScript, Vite 5
- **UI & Visualisasi**: Ant Design v5 (`antd`), `@ant-design/icons`, `@ant-design/plots`
- **Admin Framework**: Refine (`@refinedev/core`, `@refinedev/antd`, `@refinedev/react-router-v6`, `@refinedev/supabase`)
- **State / Caching**: TanStack React Query v4
- **Backend / Database / Auth**: Supabase (PostgreSQL + Auth + RLS + RPC)
- **Ekspor**: `xlsx` (aktif di Work Progress), `jspdf` & `jspdf-autotable` (terpasang, belum dipakai)
- **Pengujian**: Vitest + Testing Library (`jsdom`)
- **Deployment**: Docker, `docker-compose`, Nginx, Vercel (`vercel.json`)

---

## 2. Struktur Folder `.ai/` (6 Fitur × 2 Folder)

```text
.ai/
├── README.md                              # File ini: peta besar, stack, skrip & protokol
├── features/                              # Penjelasan teknis, aturan domain, file & risiko (1 file per fitur)
│   ├── 01-auth-rbac.md
│   ├── 02-dashboard-inventory.md
│   ├── 03-stock-movement-reports.md
│   ├── 04-spb-monitoring-bq.md            # Monitoring SPB + Perjalanan Barang + BQ vs SPB (1 bagian)
│   ├── 05-work-progress.md                # Progress Pekerjaan 9 zona (terpisah dari SPB)
│   └── 06-chatbot-shared-infra.md
├── questions/                             # Pertanyaan terbuka & tempat menyimpan keputusan pemilik proyek
│   ├── 01-auth-rbac.md
│   ├── 02-dashboard-inventory.md
│   ├── 03-stock-movement-reports.md
│   ├── 04-spb-monitoring-bq.md
│   ├── 05-work-progress.md
│   └── 06-chatbot-shared-infra.md
└── research/                              # Hasil riset domain proyek (klasifikasi BQ, alat, pekerja)
    ├── RISET_MEP_MATERIAL_ARMATUR_EQUIPMENT_ALAT_PEKERJA.md
    └── PEDOMAN_KATEGORI_SPB.md            # Taksonomi 6 kategori SPB dari Monitoring Atiara
```

---

## 3. Struktur Utama Kode Sumber

```text
admin-gudang/
├── src/
│   ├── app/                  # App.tsx & providers (auth, accessControl)
│   ├── features/             # Modul bisnis (auth, chatbot, dashboard, products, spb, stock-*, work-progress)
│   ├── mocks/                # Data mock untuk pengujian / USE_MOCK
│   └── shared/               # Layout, komponen bersama, theme, lib, hooks, types
├── supabase/migrations/      # Migrasi RLS & RPC Supabase
├── tests/                    # Diagnostics, integration, smoke, & unit tests
├── cjs/                      # Skrip utilitas & data mentah JSON/XLSX/SQL
├── AGENTS.md                 # Entry point wajib untuk semua AI
└── vite.config.ts            # Konfigurasi Vite + middleware /__client-error
```

---

## 4. Skrip NPM

- `npm run dev` — Jalankan server pengembangan Vite
- `npm run typecheck` — Pemeriksaan tipe TypeScript (`tsc --noEmit`)
- `npm run lint` — Pemeriksaan ESLint (`--max-warnings 0`)
- `npm run build` — Build produksi (`tsc -b && vite build`)
- `npm run test:run` — Jalankan seluruh pengujian Vitest
- `npm run format` — Format kode di `src/` dengan Prettier

---

## 5. Protokol Pemeliharaan `.ai/`

1. **Jangan menduplikasi**: satu fakta/aturan fitur hanya boleh ditulis di satu file `.ai/features/XX-*.md`.
2. **Simpan jawaban di tempatnya**: ketika pemilik proyek menjawab pertanyaan `ID`, ubah status & isi bagian **Jawaban / Keputusan** di `.ai/questions/XX-*.md`, lalu perbarui aturan/risiko di `.ai/features/XX-*.md` bila terkait.
3. **Commit bersama kode**: pastikan perubahan di `AGENTS.md` dan `.ai/` ikut di-commit ke git agar AI di sesi, akun, atau perangkat lain selalu membaca versi terbaru.
