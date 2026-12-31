# Panduan & Aturan Wajib AI — Admin Stock (`admin-gudang`)

> **WAJIB DIBACA OLEH AI MANAPUN** (lintas sesi, akun, dan perangkat) sebelum menganalisis atau mengubah kode di repositori ini.
> Seluruh dokumentasi hidup proyek disimpan di dalam repositori ini (`AGENTS.md` + folder `.ai/`), **tidak** bergantung pada memori sesi chat.

---

## 1. Protokol Baca Wajib & Routing ke Dokumentasi Fitur (Single Source of Truth)

Jangan menyimpan atau menduplikasi penjelasan fitur di luar file fiturnya masing-masing. Sebelum mengerjakan suatu area, **baca HANYA file panduan & file pertanyaan yang sesuai** di tabel berikut (dimulai dari [`.ai/README.md`](.ai/README.md) bila baru pertama kali membuka proyek):

| Area / Tugas yang Dikerjakan | Baca Penjelasan & Aturan Domain (Wajib) | Cek Pertanyaan / Keputusan Pemilik |
|---|---|---|
| Autentikasi, Login, RBAC, Role, Account Requests, Notifikasi, RLS | [`.ai/features/01-auth-rbac.md`](.ai/features/01-auth-rbac.md) | [`.ai/questions/01-auth-rbac.md`](.ai/questions/01-auth-rbac.md) |
| Dashboard Gudang, Inventory, Master Barang, CRUD Barang | [`.ai/features/02-dashboard-inventory.md`](.ai/features/02-dashboard-inventory.md) | [`.ai/questions/02-dashboard-inventory.md`](.ai/questions/02-dashboard-inventory.md) |
| Barang Masuk (`ProductCreatePage`/`stock-in`), Pengeluaran (`stock-out`), Stock Opname, Reports | [`.ai/features/03-stock-movement-reports.md`](.ai/features/03-stock-movement-reports.md) | [`.ai/questions/03-stock-movement-reports.md`](.ai/questions/03-stock-movement-reports.md) |
| Monitoring SPB, PO, Surat Jalan, Perjalanan Barang (Analitik SPB), BQ vs SPB, `spbStatusCache` *(satu kesatuan)* | [`.ai/features/04-spb-monitoring-bq.md`](.ai/features/04-spb-monitoring-bq.md) | [`.ai/questions/04-spb-monitoring-bq.md`](.ai/questions/04-spb-monitoring-bq.md) |
| Progress Pekerjaan (9 zona bangunan, `BubbleStage`, `FinalAccountModal`) *(terpisah dari SPB)* | [`.ai/features/05-work-progress.md`](.ai/features/05-work-progress.md) | [`.ai/questions/05-work-progress.md`](.ai/questions/05-work-progress.md) |
| Chatbot Assistant, `AdminLayout`, GlobalSearch, SmartSearch, Theme, `httpError`, Vite config | [`.ai/features/06-chatbot-shared-infra.md`](.ai/features/06-chatbot-shared-infra.md) | [`.ai/questions/06-chatbot-shared-infra.md`](.ai/questions/06-chatbot-shared-infra.md) |

- Jika tugas menyentuh lebih dari satu fitur, baca semua file `.ai/features/` terkait.
- Jika pertanyaan di `.ai/questions/XX-*.md` masih berstatus `Menunggu jawaban` dan memengaruhi perilaku yang akan diubah, **tanyakan dulu ke pemilik proyek** (jangan berasumsi diam-diam).
- Setelah pemilik proyek menjawab atau sebuah bug/fitur berubah, **langsung perbarui** file `.ai/questions/XX-*.md` dan `.ai/features/XX-*.md` terkait agar dokumentasi tetap tunggal dan akurat.

---

## 2. Aturan Global Penanganan Error (Berlaku untuk Semua Fitur)

1. **Web UI Hanya Menampilkan Status HTTP**:
   - Setiap kondisi error di layar web **HANYA boleh menampilkan kode status HTTP** (`400`, `401`, `403`, `404`, `409`, `422`, `500`, `503`, dst.) beserta judul status standar yang ringkas menggunakan komponen `HttpErrorView` (`src/shared/components/HttpErrorView.tsx`).
   - **DILARANG** menampilkan `error.message` mentah, stack trace, nama tabel/kolom database, atau detail teknis internal ke tampilan web.
   - Halaman 404 (`*` route) dan `ErrorBoundary` (500) wajib menggunakan `HttpErrorView`.
2. **Detail Error Dicatat ke Commandline / Server**:
   - Semua detail teknis (`status`, `context`, `message`, `code`, `details`, `stack`, `timestamp`) **WAJIB** dicatat lewat `reportErrorToServer(error, context)` di `src/shared/lib/httpError.ts` (diteruskan ke `/__client-error` di `vite.config.ts` dan `console.error`).

---

## 3. Standar Global Penulisan Kode, UI & Verifikasi

1. **Arsitektur & TypeScript**:
   - Pisahkan tanggung jawab jelas per folder fitur (`api.ts`, `types.ts`, `utils/`, `hooks/`, `components/`, `pages/`).
   - Gunakan TypeScript ketat; hindari penambahan `any` baru yang tidak perlu, gunakan helper normalisasi dan null-safety.
   - Jangan meninggalkan dead code, import/variabel tak terpakai, atau komentar sementara.
2. **Tema Dark/Light & Responsivitas**:
   - Hindari hardcode warna terang (seperti `#f0f0f0`, `#f5f5f5`, `#595959`) untuk surface/border/text; gunakan Ant Design `theme.useToken()` dan CSS variables di `src/shared/theme/global.css`.
   - Pastikan tampilan rapi dan tidak tumpang tindih di layar desktop, tablet, maupun mobile.
3. **Pengujian & Verifikasi Wajib**:
   - Setiap fitur baru atau perbaikan bug **wajib** memiliki unit/integration test di `tests/` (Vitest + Testing Library).
   - Sebelum mengakhiri pekerjaan, pastikan seluruh pengecekan berikut lolos tanpa error:
     - `npm run typecheck`
     - `npm run lint`
     - `npm run build`
     - `npm run test:run`
