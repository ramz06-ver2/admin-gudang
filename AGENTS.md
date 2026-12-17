# Panduan & Aturan Proyek Admin Gudang (`AGENTS.md`)

> **BACA FILE INI TERLEBIH DAHULU** sebelum mengubah source code apa pun di proyek ini.

---

## 1. Aturan Data Domain SPB / PO / Surat Jalan (WAJIB)

1. **Satu Nomor SPB Boleh Memiliki Lebih dari Satu Judul Berbeda**:
   - Dalam data operasional nyata di database (`spb`), **satu `no_spb` sah dan wajar memiliki beberapa `judul_spb` yang berbeda** (contoh nyata: `no_spb = "95"` memiliki dua dokumen/card terpisah, yaitu `"Besi Siku & UNP"` dan `"Pipa Refrigent Single Split"`).
   - **DILARANG KERAS** melempar error atau menganggap data tidak konsisten hanya karena satu `no_spb` memiliki lebih dari satu `judul_spb`.
   - Identitas unik card SPB di Monitoring SPB adalah pasangan `(no_spb, judul_spb)`.
   - Saat membuka halaman detail SPB (`/monitoring-spb/detail?spb=...&judul=...`):
     - Jika parameter `judul` diberikan, tampilkan **hanya** baris tabel `spb` dengan `no_spb` dan `judul_spb` yang cocok.
     - Jika parameter `judul` tidak diberikan, tampilkan seluruh baris yang cocok dengan `no_spb` tersebut tanpa error.
2. **Isolasi Sumber Data Detail SPB**:
   - Detail card SPB hanya mengambil baris dari tabel `spb` (tidak menggandakan baris dari `surat_jalan`).
   - Nomor SPB lain tidak boleh tercampur meskipun judulnya sama (mis. SPB `37` vs SPB `38` yang sama-sama berjudul `"AC&Alat kerja"`).
3. **Aturan Surat Jalan**:
   - Surat Jalan nomor `1` dan `2` diabaikan pada card/detail Monitoring SPB (tetap tercatat di `spbStatusCache` / analitik).

---

## 2. Aturan Penanganan Error (Web UI vs Commandline/Server)

1. **Web UI Hanya Menampilkan Status HTTP**:
   - Setiap kondisi error di halaman web **HANYA boleh menampilkan kode status HTTP** (`400`, `401`, `403`, `404`, `409`, `422`, `500`, `503`, dst.) beserta judul status standar yang ringkas, rapi, dan ramah pengguna menggunakan komponen `HttpErrorView` (`src/shared/components/HttpErrorView.tsx`).
   - **DILARANG** menampilkan `error.message` mentah, stack trace, nama tabel/kolom database, atau detail teknis internal ke tampilan web.
   - Halaman 404 (`*` route) dan `ErrorBoundary` (500) juga wajib menggunakan `HttpErrorView`.
2. **Detail Error Dicatat ke Commandline / Server**:
   - Semua detail error teknis (`status`, `context`, `message`, `code`, `details`, `stack`, `timestamp`) **WAJIB** dicatat melalui `reportErrorToServer(error, context)` di `src/shared/lib/httpError.ts`.
   - Saat aplikasi berjalan di Vite dev/preview server, detail error diteruskan ke endpoint `/__client-error` (dikonfigurasi di `vite.config.ts`) sehingga muncul lengkap di commandline/terminal server, selain juga dicatat di `console.error`.

---

## 3. Standar Penulisan Kode & Best Practice

1. **Arsitektur & Kerapihan Kode**:
   - Pisahkan tanggung jawab secara jelas per folder fitur (`api.ts`, `types.ts`, `utils/`, `hooks/`, `components/`, `pages/`).
   - Gunakan TypeScript secara ketat; hindari penambahan `any` baru yang tidak perlu, gunakan helper normalisasi dan null-safety.
   - Jangan meninggalkan dead code, import/variabel tidak terpakai, komentar sementara, atau kode yang tidak pernah dieksekusi.
   - Format kode rapi, konsisten, mudah dibaca, dengan penamaan fungsi/variabel yang deskriptif.
2. **Desain UI, Tema Dark/Light & Responsivitas**:
   - Hindari hardcode warna terang (seperti `#f0f0f0`, `#f5f5f5`, `#595959`) untuk surface/border/text; gunakan Ant Design `theme.useToken()` dan CSS variables di `src/shared/theme/global.css` agar tampilan konsisten di **Dark Mode** maupun **Light Mode**.
   - Pastikan layout rapi dan tidak tumpang tindih di layar desktop, tablet, maupun mobile.
3. **Pengujian & Verifikasi Wajib**:
   - Setiap fitur baru atau perbaikan bug **wajib** memiliki unit/integration test di `tests/` (Vitest + Testing Library).
   - Sebelum mengakhiri pekerjaan, pastikan seluruh pengecekan berikut berjalan dan lolos tanpa error:
     - `npm run typecheck`
     - `npm run lint`
     - `npm run build`
     - `npm run test:run`
