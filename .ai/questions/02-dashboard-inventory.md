# Pertanyaan 02 — Dashboard Gudang & Inventory / Master Barang

> **Acuan fitur**: [`../features/02-dashboard-inventory.md`](../features/02-dashboard-inventory.md)
> Jawab langsung di bagian **Jawaban** pada file ini atau sampaikan di chat dengan menyebutkan ID pertanyaannya (mis. `DASH-1: ...`).

---

### `DASH-1` — Aturan KPI & Fallback `surat_jalan` di Dashboard
Saat `useDashboardStats` fallback ke `surat_jalan`, apakah Surat Jalan nomor **`1` dan `2`** juga harus diabaikan seperti di Monitoring SPB? Dan apakah KPI `Total Barang` / `Total Stok` di Dashboard memang sengaja mencakup semua kategori (`Material` + `Alat Bantu`), sementara tabel di bawahnya hanya menampilkan `Material`?

- **Status**: `Menunggu jawaban`
- **Jawaban / Keputusan**: *(isi di sini)*

---

### `INV-1` — Batas `limit(50)` Riwayat Pengeluaran di `InventoryPage`
Saat ini badge & total transaksi tab *Pengeluaran (Breakdown)* dan *Diluar Breakdown* mentok dari hasil 50 baris item mentah terakhir. Apakah seharusnya menampilkan total riil seluruh database dengan pagination server-side / filter rentang tanggal?

- **Status**: `Menunggu jawaban`
- **Jawaban / Keputusan**: *(isi di sini)*

---

### `INV-2` — Pensiun Komponen Lama & Data Mock Sembako
Apakah komponen orphan `LowStockTable` dan `StockInChart` (serta view `v_stok_menipis`/`v_barang_lengkap` dan `mockProducts` bertema sembako) memang sudah dipensiunkan permanen dan boleh dihapus / disesuaikan ke domain material MEP?

- **Status**: `Menunggu jawaban`
- **Jawaban / Keputusan**: *(isi di sini)*

---

### `INV-3` — Kebutuhan Export Excel/CSV
Apakah diperlukan fitur **export Excel/CSV** pada katalog Inventory dan riwayat pengeluaran?

- **Status**: `Menunggu jawaban`
- **Jawaban / Keputusan**: *(isi di sini)*

---

### `INV-4` — Perilaku Tombol `Mulai Pengeluaran` (`Alt+M`) untuk Publik
Di Dashboard publik, user yang belum login bisa mengisi seluruh wizard terlebih dahulu sebelum akhirnya diarahkan ke `/login`. Apakah tombol ini lebih baik disembunyikan untuk user publik, atau langsung diarahkan ke `/login` sebelum wizard dibuka?

- **Status**: `Menunggu jawaban`
- **Jawaban / Keputusan**: *(isi di sini)*
