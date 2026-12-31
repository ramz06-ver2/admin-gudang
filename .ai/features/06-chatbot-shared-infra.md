# 06 — Chatbot Assistant & Infrastruktur Shared UI/UX

> **Pertanyaan terbuka terkait fitur ini**: [`../questions/06-chatbot-shared-infra.md`](../questions/06-chatbot-shared-infra.md)
> **Sumber kebenaran tunggal**: Seluruh detail Chatbot, `AdminLayout`, `GlobalSearch`, `SmartSearch`, sistem Tema, `httpError`, `ErrorBoundary`, `vite.config.ts`, `queryClient`, serta daftar dead code global hanya dicatat di file ini.

---

## 1. Tujuan Fitur

- **Chatbot Assistant**: Dialog cepat layar penuh (saat ini dirender khusus `superuser` di `AdminLayout`) untuk menanyakan ringkasan stok, stok menipis/habis, status SPB/PO/SJ, pencarian barang, dan hierarki role.
- **AdminLayout**: Kerangka navigasi sidebar Refine (tanpa header atas), identitas/popover akun, badge notifikasi, toggle tema, `GlobalSearch`, dan `SuperUserChatbot`.
- **GlobalSearch & SmartSearch**: Pencarian command palette (`Ctrl+K`) lintas halaman dan autocomplete multi-token dengan normalisasi ukuran/satuan teknik (`6 inch` → `6"`, `20 mm` → `20mm`, `2,5` → `2.5`, `3 x 2.5` → `3x2.5`).
- **Sistem Tema Dark/Light**: Pengaturan mode warna seragam (default `"dark"`, `localStorage["admin-stock-theme-mode"]`) via Ant Design `theme.useToken()` + CSS variables.
- **HTTP Error Handling & Vite Middleware**: Menyembunyikan detail teknis DB/JS di UI (`HttpErrorView` hanya menampilkan kode status HTTP) sambil mengirim detail lengkap ke terminal server lewat `POST /__client-error`.
- **Query Infrastructure**: Konfigurasi terpusat `appQueryClient` (TanStack Query v4) dan `QUERY_KEYS` / `MUTATION_INVALIDATION_MAP` agar cache konsisten dan bebas *refetch storm*.

---

## 2. File Utama

- **Chatbot**: `src/features/chatbot/ChatbotEngine.ts`, `src/features/chatbot/ChatbotWidget.tsx`
- **Entry & Layout**: `src/index.tsx`, `src/app/App.tsx`, `src/shared/layout/AdminLayout.tsx`
- **Shared Components**: `GlobalSearch.tsx`, `SmartSearchInput.tsx`, `ErrorBoundary.tsx`, `HttpErrorView.tsx`, `StatusBadge.tsx`
- **Shared Lib & Hooks**: `httpError.ts`, `smartSearch.ts`, `config.ts` (`USE_MOCK = false`), `constants.ts`, `queryClient.ts`, `queryKeys.ts`, `supabaseClient.ts`, `mappers.ts`, `format.ts`, `useKeyboardShortcut.ts`, `useDebounce.ts`
- **Theme**: `src/shared/theme/themeConfig.ts`, `ThemeContext.tsx`, `ThemeToggleButton.tsx`, `global.css`
- **Server Middleware**: `vite.config.ts` (`clientErrorLoggerPlugin` → `POST /__client-error`, batas body 32 KB)
- **Dead / Kosong**: `src/app/router.tsx` (0 B), `src/app/providers/dataProvider.ts` (0 B), `src/shared/components/Rupiah.tsx`

---

## 3. Cara Kerja Nyata

- **Chatbot**: Berbasis **pencocokan keyword/regex berurutan** (bukan LLM): role → SPB/PO/SJ → stok menipis/habis → ringkasan gudang → pencarian barang → fallback panduan. Setiap pertanyaan data memanggil `supabaseClient.from(table).select("*")` langsung tanpa cache.
- **GlobalSearch**: Shortcut `Ctrl+K`, debounce 200ms, `useProductSearch` (server `.or()` `ilike` + skor `scoreSmartMatch`), navigasi keyboard (`ArrowDown`, `ArrowUp`, `Enter` → `/products/create?productId=...`, `Escape`).
- **SmartSearch**: Multi-token normalized substring matching (`every` token wajib cocok) dengan bobot skor dan deduplikasi `buildSmartSuggestions`.
- **ErrorBoundary + HttpErrorView + `/__client-error`**:
  - `ErrorBoundary` menangkap crash render React, mengirim laporan via `reportErrorToServer`, dan merender `<HttpErrorView status={500} />`.
  - `HttpErrorView` memetakan `AppHttpError`, `status`/`statusCode`, kode PostgREST (`PGRST116`→404, `23505`→409, `42501`→403), dan error jaringan/timeout ke status HTTP standar.
  - `reportErrorToServer` selalu mencatat ke `console.error` dan mengirim `POST /__client-error` (`keepalive: true`).
- **Tema**: `ThemeProvider` menyinkronkan `html[data-theme]`, class `dark`/`light`, `colorScheme`, dan `ConfigProvider` Ant Design.

---

## 4. Temuan, Risiko & Bug Aktif

1. **Chatbot diam-diam fallback ke `mockProducts` sembako**: kondisi `if (USE_MOCK || mockProducts.length > 0)` di `ChatbotEngine.ts` mengabaikan `USE_MOCK = false` bila Supabase error atau tabel `barang` kosong.
2. **Inkonsistensi domain & tema Chatbot**:
   - Pencarian SPB memakai `.includes(targetNo)` (`"spb 1"` ikut cocok `"10"`, `"12"`), preview multi-judul hanya menampilkan judul pertama, dan link aksi tanpa parameter `judul`.
   - Tidak memfilter SJ `1` & `2` dan ambang stok menipis selalu keras `<= 5` (`mapProduct` mengisi `minStock: 0`).
   - `ChatbotWidget.tsx` meng-hardcode warna terang (`#f5f7fa`, `#ffffff`, `#1f1f1f`, `#e6ebf1`, `#d9d9d9`) dan merender sintaks markdown `**bold**` sebagai teks bintang mentah.
   - Error DB ditelan tanpa `reportErrorToServer`, memakai `any[]`, dan query `select("*")` tanpa cache.
3. **`ErrorBoundary` di luar `ThemeProvider` (`src/index.tsx`)**: crash fatal saat Dark Mode merender token Light Mode di atas background gelap.
4. **Logging `/__client-error` hanya aktif di Vite dev/preview**: di static hosting produksi request gagal diam-diam; middleware juga belum strip query string dan belum punya batas/autentikasi di preview server.
5. **GlobalSearch & Shortcut**:
   - `SHORTCUTS.GLOBAL_SEARCH` di `constants.ts` bernilai `" "` (spasi) dan tidak dipakai; `GlobalSearch.tsx` hardcode `Ctrl+K` (belum `Cmd+K` macOS).
   - Tidak ada tombol trigger di UI (mobile/tablet sulit membuka), tidak menampilkan error state, dan klik hasil oleh user publik mengarahkan ke route terproteksi `/products/create` (terlempar ke `/login`).
   - Limit server `Math.max(limit * 4, 120)` pada `useProductSearch` bisa melewatkan hasil relevan jika ada >120 kecocokan sebagian.
6. **Ketidaksesuaian `httpError.ts` & `NotFoundRoute`**:
   - Pengecekan `errObj.name === "AuthGuardError"` tidak cocok dengan class di `authGuard.ts` (`AuthenticationError`, `AuthorizationError`, `SessionExpiredError`).
   - `NotFoundRoute` (404) tidak tercatat ke `/__client-error` karena prop `error` tidak diberikan.
7. **UI & Dependency Tak Terpakai**:
   - `ThemeToggleButton` tampil ganda (di popover logo dan bawah sidebar).
   - `supabaseClient.ts` memakai placeholder URL/key saat env hilang tanpa fail-fast error.
   - File kosong/unused: `src/app/router.tsx`, `src/app/providers/dataProvider.ts`, `src/shared/components/Rupiah.tsx`.
   - Dependency tak terpakai di `package.json`: `@refinedev/kbar`, `kbar`, `@refinedev/simple-rest`, `react-error-boundary`.

---

## 5. Pengujian Terkait

- `tests/unit/auth/chatbot/chatbot-widget.test.tsx`
- `tests/unit/shared/http-error-handling.test.tsx`
- `tests/unit/shared/smart-search.test.ts`
- `tests/unit/hooks/useKeyboardShortcut.test.ts`
- `tests/unit/theme/theme-provider.test.tsx`
- `tests/smoke/app.test.tsx`
