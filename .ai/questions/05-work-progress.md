# Pertanyaan 05 — Progress Pekerjaan (9 Zona Bangunan)

> **Acuan fitur**: [`../features/05-work-progress.md`](../features/05-work-progress.md)
> Jawab langsung di bagian **Jawaban** pada file ini atau sampaikan di chat dengan menyebutkan ID pertanyaannya (mis. `WP-6: ...`).
> *(Catatan: Pertanyaan `ANL-1..5` sudah dipindahkan ke [`04-spb-monitoring-bq.md`](./04-spb-monitoring-bq.md) karena Monitoring SPB, Perjalanan Barang, dan BQ vs SPB adalah satu kesatuan yang terpisah dari Progress Pekerjaan.)*

---

### `WP-1` — Persistensi ke Database vs Mode Simulasi & Pemisahan dari SPB
Apakah perubahan progress (zona/divisi) dan rename zona seharusnya disimpan permanen ke tabel Supabase `progress_pekerjaan` (memanfaatkan RLS tulis Super User yang sudah ada), dan apakah tombol simulasi `"Acak"` masih dibutuhkan di produksi?

- **Status**: `Terjawab (sebagian)`
- **Jawaban / Keputusan**: Tidak perlu digabung — **SPB dan Progress adalah dua hal yang berbeda**. *(Poin persistensi DB & tombol `"Acak"` khusus di halaman Progress ditanyakan ulang lebih spesifik di `WP-6`.)*

---

### `WP-2` — Rumus Progress Resmi Proyek
Untuk progress gabungan per divisi maupun per zona, mana yang menjadi acuan resmi proyek: rata-rata sederhana jumlah item, atau rata-rata tertimbang berdasarkan anggaran BQ (`total`)?

- **Status**: `Ditunda (Menunggu data)`
- **Jawaban / Keputusan**: Nanti akan diberikan datanya.

---

### `WP-3` — Standardisasi 9 Zona Bangunan
Apakah 9 zona kanonik (`Tamra`, `Vanna`, `Arrival`, `Genset`, `Pressuite`, `Royal Villa`, `Site Plan`, `Wellness`, `Elevator`) sudah final?

- **Status**: `Terjawab`
- **Jawaban / Keputusan**: Ya, itu nama area bangunannya (final). *(Poin normalisasi typo ejaan dari DB ditanyakan di `WP-7`.)*

---

### `WP-4` — Format Export Excel `Final Account`
Apakah export Excel `Final Account` cukup 1 sheet ringkasan per zona, atau perlu ditambah sheet rincian divisi (`bagian_pekerjaan`) dan daftar item BQ?

- **Status**: `Ditunda (Tahan)`
- **Jawaban / Keputusan**: Diurus nanti, tahan saja untuk sementara.

---

### `WP-5` — Hak Akses Halaman Progress Pekerjaan
Apakah halaman Progress Pekerjaan tetap eksklusif untuk Super User, atau Supervisor/Admin boleh memiliki akses *read-only*?

- **Status**: `Terjawab (sementara)`
- **Jawaban / Keputusan**: Untuk sementara masih **eksklusif untuk Super User**; nanti akan di-update lagi.

---

## Pertanyaan Lanjutan (Baru — Tindak Lanjut Jawaban di Atas)

### `WP-6` — Tombol `"Acak"` & Penyimpanan Sementara Khusus Halaman Progress (Tindak lanjut `WP-1`)
Terlepas dari SPB, khusus **di dalam halaman `/progress-pekerjaan` sendiri**: apakah edit manual slider/rename zona cukup tetap di `localStorage` dulu sampai data resmi dari `WP-2` diberikan, dan apakah tombol simulasi **`"Acak"`** masih dibutuhkan untuk demo?

- **Status**: `Menunggu jawaban`
- **Jawaban / Keputusan**: *(isi di sini)*

---

### `WP-7` — Kerapihan Ejaan Nama Area di Tabel `progress_pekerjaan` (Tindak lanjut `WP-3`)
Karena 9 nama area bangunan sudah final, apakah data kolom `bangunan` di Supabase sudah 100% seragam dengan 9 nama tersebut, atau masih ada variasi ejaan/typo (mis. `wellnes`, `presiden suite`, `lift`) sehingga `workProgressCalculations.ts` tetap butuh normalisasi alias?

- **Status**: `Menunggu jawaban`
- **Jawaban / Keputusan**: *(isi di sini)*
