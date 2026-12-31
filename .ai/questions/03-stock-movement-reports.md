# Pertanyaan 03 — Barang Masuk, Pengeluaran Barang, Stock Opname & Reports

> **Acuan fitur**: [`../features/03-stock-movement-reports.md`](../features/03-stock-movement-reports.md)
> Jawab langsung di bagian **Jawaban** pada file ini atau sampaikan di chat dengan menyebutkan ID pertanyaannya (mis. `STO-1: ...`).

---

### `STO-1` — Tanggal Backdate pada `EntryPage` (RPC `issue_stock`)
*(Bug kritis)* Apakah pemilih tanggal (`Hari Ini` / `Kemarin` / `DatePicker`) di `EntryPage.tsx` memang harus menyimpan transaksi ke tanggal pilihan tersebut? Jika ya, apakah signature RPC `issue_stock` di Supabase sudah menerima parameter tanggal (mis. `p_date` / `p_created_at`) atau perlu dimigrasi?

- **Status**: `Menunggu jawaban`
- **Jawaban / Keputusan**: *(isi di sini)*

---

### `STI-1` — Pemindahan `ProductCreatePage`, Hapus `useStockEntryMutations`, & `StockInListPage`
Apakah halaman `/products/create` (*"Tambah Barang Masuk"*) memang sengaja difungsikan khusus untuk pencatatan **barang masuk** (bukan membuat produk baru)? Jika ya, apakah aman dirapikan ke dalam `src/features/stock-in/` dan file orphan `useStockEntryMutations.ts` (yang skema kolomnya tidak cocok dengan `barang_masuk`) dihapus? Apakah juga dibutuhkan halaman riwayat permanen `StockInListPage`?

- **Status**: `Menunggu jawaban`
- **Jawaban / Keputusan**: *(isi di sini)*

---

### `STO-2` — Master Lokasi (`WORKPLACE_OPTIONS`) & Jenis Pekerjaan (`JOB_TYPES`)
Saat ini 4 lokasi kerja (`Tamra`, `Royal Ville`, `Wellness`, `President Suite`) masih diimpor dari `src/mocks/entry.ts` dan `JOB_TYPES` di-hardcode. Apakah ke depannya keduanya perlu dipindahkan ke tabel master di Supabase agar bisa ditambah/edit tanpa deploy ulang?

- **Status**: `Menunggu jawaban`
- **Jawaban / Keputusan**: *(isi di sini)*

---

### `OPN-1 & REP-1` — Roadmap `stock-opname`, `reports`, & `jspdf`
Apakah modul **`stock-opname`** dan **`reports`** (termasuk library `jspdf` / `jspdf-autotable` yang sudah terpasang) masuk roadmap dekat? Jika ya, laporan/berita acara apa saja yang dibutuhkan (PDF/Excel kartu stok, rekap per periode/proyek/pekerja, berita acara opname) dan siapa role yang boleh mengaksesnya?

- **Status**: `Menunggu jawaban`
- **Jawaban / Keputusan**: *(isi di sini)*

---

### `CLEAN-1` — Pembersihan Folder Duplikat Root `features/`
Bolehkah seluruh folder duplikat kosong (10 file 0-byte) di root `features/` (`dashboard`, `products`, `reports`, `spb`, `stock-in`, `stock-opname`, `stock-out`) dihapus agar tidak membingungkan developer/AI?

- **Status**: `Menunggu jawaban`
- **Jawaban / Keputusan**: *(isi di sini)*
