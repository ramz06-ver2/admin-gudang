# Pertanyaan 04 — Monitoring SPB, PO, Surat Jalan, Perjalanan Barang & BQ vs SPB

> **Acuan fitur**: [`../features/04-spb-monitoring-bq.md`](../features/04-spb-monitoring-bq.md)
> Jawab langsung di bagian **Jawaban** pada file ini atau sampaikan di chat dengan menyebutkan ID pertanyaannya (mis. `SPB-1: ...` atau `ANL-6: ...`).

---

## A. Monitoring SPB, PO & Surat Jalan

### `SPB-1` — Sumber Kebenaran Edit Judul SPB/PO & Multi-PO
Saat user mengedit judul dokumen, apakah `localStorage` (`spb-po-title-overrides`) memang disengaja sebagai override lokal, atau **DB harus jadi satu-satunya sumber kebenaran** (bila DB gagal, tampilkan error via `HttpErrorView`/notifikasi dan jangan simpan lokal)? Bagaimana aturan edit judul untuk card SPB yang memiliki >1 PO (`combinedPo`)?

- **Status**: `Menunggu jawaban`
- **Jawaban / Keputusan**: *(isi di sini)*

---

### `SPB-2` — Pengayaan Kedatangan SPB dari Surat Jalan & Fallback `mapSingleSjItem`
Di `spbStatusCache` (Analitik), baris `spb` tanpa `material_datang_tgl` mewarisi tanggal & total qty dari `surat_jalan` (termasuk SJ `1` & `2`), sedangkan di halaman Monitoring SPB tidak. **Mana yang sesuai operasional nyata?** Dan di halaman detail item `type=sj` (`mapSingleSjItem`), apakah `tanggal_surat_jalan` boleh dianggap sebagai tanggal kedatangan?

- **Status**: `Menunggu jawaban`
- **Jawaban / Keputusan**: *(isi di sini)*

---

### `SPB-3` — Baris `judul_spb = NULL` pada `no_spb` Multi-Judul
Jika satu `no_spb` memiliki beberapa `judul_spb` berbeda *dan* kebetulan ada baris dengan `judul_spb = NULL`, apakah baris `NULL` itu seharusnya masuk ke card terpisah (`judul` kosong), atau diperbaiki di level database agar tidak pernah `NULL`?

- **Status**: `Menunggu jawaban`
- **Jawaban / Keputusan**: *(isi di sini)*

---

### `SPB-4` — Keamanan RLS `po` & `surat_jalan` untuk SPB `"belum di proses"`
Secara operasional, apakah mungkin ada baris `po` atau `surat_jalan` yang merujuk ke SPB berstatus `"belum di proses"`? Jika mungkin, perlukah RLS tabel `po` dan `surat_jalan` diperketat agar pengunjung publik tidak bisa membaca turunannya?

- **Status**: `Menunggu jawaban`
- **Jawaban / Keputusan**: *(isi di sini)*

---

### `SPB-5` — Rencana CRUD / Import SPB, PO, & Surat Jalan di Web
Apakah ke depan akan ada fitur tambah/edit/import data SPB, PO, atau Surat Jalan langsung melalui antarmuka web (bukan lewat skrip di `cjs/`)?

- **Status**: `Menunggu jawaban`
- **Jawaban / Keputusan**: *(isi di sini)*

---

## B. Perjalanan Barang (Analitik SPB) & BQ vs SPB

### `ANL-1` — Sumber Status `Material On Site` di BQ vs SPB
Apakah status `Material On Site` pada BQ Coverage wajib mengacu pada `surat_jalan`, atau cukup dari `spb.material_datang_tgl` seperti sekarang?

- **Status**: `Terjawab`
- **Jawaban / Keputusan**: Ya, mengacu pada **`surat_jalan`**, karena itu satu-satunya keterangan bahwa barang tersebut sudah mau datang / datang. *(Detail SJ `1` & `2` ditindaklanjuti di `ANL-6`.)*

---

### `ANL-2` — Multi-SPB, Beda Satuan, & Prediksi Kecukupan SPB vs BQ
Jika 1 item BQ dipenuhi oleh beberapa dokumen/baris SPB atau berbeda satuan (mis. BQ dalam `m'`, SPB dalam `roll`/`batang`), bagaimana kolom `SUMBER SPB` dan status `CUKUP`/`KURANG` seharusnya dihitung?

- **Status**: `Terjawab (arah desain)`
- **Jawaban / Keputusan**: Itulah inti tugas modul ini — sistem harus bisa **menerka/memprediksi** apakah hitungan di SPB sudah cukup atau belum dibanding kebutuhan BQ. *(Detail aturan konversi & contoh kasus ditindaklanjuti di `ANL-7`.)*

---

### `ANL-3` — Isi & Ejaan Kolom `"ACCTUAL"` di Tab BQ
Data apa yang nantinya harus mengisi kolom `ACCTUAL`, dan apakah ejaannya ingin diubah?

- **Status**: `Ditunda (Tahan)`
- **Jawaban / Keputusan**: Nanti akan dibuat tabel **`final_account`** dan sumber kolom ini diambil dari sana. Untuk saat ini ditahan dulu.

---

### `ANL-4` — Label `"Akurasi AI"` & Kalibrasi Kondisi Nyata
Apakah label `"Akurasi AI"` sebaiknya diganti, dan bagaimana cara mengkalibrasinya?

- **Status**: `Terjawab (arah desain)`
- **Jawaban / Keputusan**: Label **`Akurasi AI` dipertahankan** untuk menjelaskan seberapa akurat prediksi terhadap kondisi dunia nyata. `100%` adalah validasi ahli lapangan (nanti pemilik proyek akan memberikan acuan 100%-nya); tugas AI/sistem adalah memprediksi kecocokan setinggi mungkin. *(Format data acuan ditindaklanjuti di `ANL-8`.)*

---

### `ANL-5` — Double-Count `SpbAnalyticsButton` & File Dead Code
Apakah 3 kategori di `SpbAnalyticsButton` perlu dipisah tanpa double-count, dan bolehkah file tak terpakai `AreaAnalyticsMenuButton.tsx` dihapus?

- **Status**: `Terjawab (Siap dieksekusi)`
- **Jawaban / Keputusan**: Ya, hapus saja file yang tidak berguna sama sekali (`AreaAnalyticsMenuButton.tsx`, dan perbaiki perhitungan cincin/tooltip tanpa double-count saat tugas eksekusi kode dijalankan).

---

## C. Pertanyaan Lanjutan (Baru — Tindak Lanjut Jawaban di Atas)

### `ANL-6` — Cakupan SJ `1` & `2` pada `Material On Site` (Tindak lanjut `ANL-1`)
Karena `Material On Site` di BQ vs SPB wajib mengacu pada `surat_jalan`, apakah **Surat Jalan nomor `1` dan `2` ikut dihitung** (agar sama dengan `spbStatusCache` / grafik Perjalanan Barang) atau **diabaikan** (agar sama dengan card/detail Monitoring SPB)?

- **Status**: `Menunggu jawaban`
- **Jawaban / Keputusan**: *(isi di sini)*

---

### `ANL-7` — Standar Konversi Satuan & Akumulasi Multi-SPB (Tindak lanjut `ANL-2`)
Agar prediksi **Cukup vs Kurang** SPB terhadap BQ mendekati kondisi lapangan, apakah kamu punya **standar konversi satuan proyek** yang pasti (mis. 1 batang pipa = 6 m, 1 roll kabel = 100 m, 1 zak = 40/50 kg), serta apakah 1 item BQ yang diorder di beberapa SPB berbeda memang harus **dijumlahkan otomatis**?

- **Status**: `Menunggu jawaban`
- **Jawaban / Keputusan**: *(isi di sini)*

---

### `ANL-8` — Format Acuan Ground Truth 100% dari Ahli Lapangan (Tindak lanjut `ANL-4`)
Nanti saat kamu memberikan acuan kecocokan 100% dari ahli lapangan, formatnya akan berupa apa (Excel/CSV pasangan baris SPB ↔ BQ, atau koreksi langsung per item di web) — dan apakah perlu dibuatkan tempat khusus di web/database untuk menyimpan acuan evaluasi tersebut agar `Akurasi AI` bisa terukur secara objektif?

- **Status**: `Menunggu jawaban`
- **Jawaban / Keputusan**: *(isi di sini)*
