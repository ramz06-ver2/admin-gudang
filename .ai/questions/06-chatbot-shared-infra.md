# Pertanyaan 06 — Chatbot Assistant & Infrastruktur Shared UI/UX

> **Acuan fitur**: [`../features/06-chatbot-shared-infra.md`](../features/06-chatbot-shared-infra.md)
> Jawab langsung di bagian **Jawaban** pada file ini atau sampaikan di chat dengan menyebutkan ID pertanyaannya (mis. `BOT-1: ...` atau `INF-1: ...`).

---

### `BOT-1` — Akses & Evolusi Chatbot Assistant
Apakah Chatbot memang ditujukan **eksklusif untuk Super User** saja, atau ke depan juga dibuka untuk Supervisor/Admin/Publik? Apakah logika berbasis keyword/regex saat ini sudah cukup (dengan perbaikan cache & akurasi), atau berencana dihubungkan ke LLM/API eksternal?

- **Status**: `Menunggu jawaban`
- **Jawaban / Keputusan**: *(isi di sini)*

---

### `BOT-2` — Fallback Data & Error Handling Chatbot
Saat Supabase sedang bermasalah atau tabel `barang` kosong, apakah Chatbot seharusnya menampilkan status/error HTTP (dan mencatat ke `/__client-error`), alih-alih diam-diam menampilkan `mockProducts` sembako?

- **Status**: `Menunggu jawaban`
- **Jawaban / Keputusan**: *(isi di sini)*

---

### `INF-1` — Tujuan Logging `/__client-error` di Production
Untuk environment **production** (di luar `vite dev` / `vite preview`), ke mana detail error dari `reportErrorToServer()` seharusnya dikirim (backend API khusus, Sentry/Logtail, atau cukup di `console.error` browser)?

- **Status**: `Menunggu jawaban`
- **Jawaban / Keputusan**: *(isi di sini)*

---

### `INF-2` — Perilaku `GlobalSearch` untuk Mobile & User Publik
Apakah `GlobalSearch` perlu diberi **tombol/icon pemicu di UI** (untuk pengguna mobile/tablet) dan mendukung `Cmd+K` (macOS)? Untuk pengguna publik (belum login), jika mereka memilih barang di `GlobalSearch`, apakah seharusnya diarahkan ke `/inventory` daripada `/products/create` (yang membutuhkan login)?

- **Status**: `Menunggu jawaban`
- **Jawaban / Keputusan**: *(isi di sini)*

---

### `INF-3` — Pembersihan Dead Code & Perbaikan Tema Global
Bolehkah file kosong (`src/app/router.tsx`, `src/app/providers/dataProvider.ts`), komponen tak terpakai (`Rupiah.tsx`), konstanta `SHORTCUTS.GLOBAL_SEARCH`, dan dependency tak terpakai (`kbar`, `@refinedev/kbar`, `react-error-boundary`, `@refinedev/simple-rest`) dibersihkan sekaligus memperbaiki Dark Mode pada `ChatbotWidget` dan `ErrorBoundary`?

- **Status**: `Menunggu jawaban`
- **Jawaban / Keputusan**: *(isi di sini)*
