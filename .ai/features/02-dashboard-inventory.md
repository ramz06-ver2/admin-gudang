# 02 — Dashboard Gudang & Inventory / Master Barang

> **Pertanyaan terbuka terkait fitur ini**: [`../questions/02-dashboard-inventory.md`](../questions/02-dashboard-inventory.md)
> **Sumber kebenaran tunggal**: Seluruh detail Dashboard, katalog Inventory, CRUD master barang, dan mock data terkait hanya dicatat di file ini.

---

## 1. Tujuan Fitur

- **Dashboard (`/dashboard`, publik)**: Ringkasan cepat kondisi gudang (jumlah jenis barang, total stok, barang masuk & keluar 30 hari terakhir), daftar cepat stok kategori `Material`, aktivitas barang keluar hari ini, dan pintasan `Alt+M` untuk memulai wizard pengeluaran barang.
- **Inventory (`/inventory`, publik baca / login CRUD)**: Katalog persediaan & riwayat pengeluaran dalam 4 tab:
  1. **Stok Material** (katalog + CRUD)
  2. **Stok Alat Bantu** (katalog + CRUD)
  3. **Pengeluaran (Breakdown)** (riwayat `is_breakdown = true`)
  4. **Diluar Breakdown** (riwayat `is_breakdown = false`)

---

## 2. File Utama & Rute

| Sub-Fitur | Rute | Akses | File Utama |
|---|---|---|---|
| Dashboard Page | `/dashboard` (`/` redirect ke sini) | Publik | `src/features/dashboard/pages/DashboardPage.tsx` |
| Dashboard Hooks | — | Internal | `src/features/dashboard/useDashboardStats.ts` |
| Dashboard Components | — | Internal | `QuickPanel.tsx`, `StatCard.tsx`, `StockTable.tsx`, `StockExitList.tsx` |
| Inventory Page | `/inventory` | Publik (baca) / `edit_data` (CRUD) | `src/features/products/pages/InventoryPage.tsx` |
| Master Barang API & Hooks | — | Internal | `src/features/products/api.ts`, `useProducts.ts`, `useProductSearch.ts` |
| Tabel Stok & Outbound | — | Internal | `src/features/products/components/InventoryTable.tsx` |
| Mock Data | — | Hanya `USE_MOCK=true` | `src/mocks/dashboard.ts`, `src/mocks/products.ts`, `src/mocks/stockEntries.ts` |
| Orphan / Kosong | — | Tidak aktif | `src/features/dashboard/api.ts` (0 B), `useLowStock.ts`, `useStockInChart.ts`, `LowStockTable.tsx`, `StockInChart.tsx`, `src/features/products/types.ts` (0 B) |

*(Catatan: halaman `/products/create` didokumentasikan di [`03-stock-movement-reports.md`](./03-stock-movement-reports.md) karena secara fungsional merupakan fitur Barang Masuk.)*

---

## 3. Cara Kerja & Sumber Data

- **`barang`**:
  - `useProducts`: pagination per 1.000 baris (guard 50 iterasi = maks. 50.000 baris), urut `stok DESC, nama ASC`, filter opsional `kategori`.
  - `useDashboardStats`: pagination `select("stok")` untuk menghitung `totalProducts` & `totalStock` dari **semua baris** `barang`.
  - CRUD di `products/api.ts` (`createBarang`, `updateBarang`, `deleteBarang`) dijaga `requirePermission("edit_data", ...)`, lalu memanggil `invalidateOnMutation(appQueryClient, ...)`. Tombol CRUD hanya tampil pada `type === "stock" && canManageBarang(effectiveRole)`.
- **`barang_masuk` + Fallback `surat_jalan`**:
  - `useDashboardStats` membaca `jumlah_barang_masuk, tanggal_pengiriman` 30 hari terakhir. Jika kosong atau error, otomatis fallback mem-paginate `surat_jalan` (`material_datang_tgl ?? tanggal_surat_jalan` dan `material_datang_qty ?? jumlah`).
- **`barang_keluar`**:
  - `useDashboardStats` membaca `jumlah_barang_keluar, created_at` 30 hari terakhir.
  - `InventoryPage` dan `DashboardPage` memakai `useStockExits` (detail lengkap di [`03-stock-movement-reports.md`](./03-stock-movement-reports.md)).
- **Pencarian**: `StockTable` dan `InventoryTable` memakai `SmartSearchInput` (client-side); `useProductSearch` melakukan `.or()` `ilike` server-side + ranking lokal `scoreSmartMatch`.
- **Export**: Belum tersedia export Excel/CSV/PDF di Dashboard maupun Inventory.

---

## 4. Temuan, Risiko & Bug Aktif

1. **Inkonsistensi cakupan kategori**: KPI Dashboard menghitung **semua kategori**, `StockTable` di Dashboard hanya menampilkan `Material`, dan `InventoryPage` hanya membuat tab `Material` & `Alat Bantu` (kategori lain/null tersembunyi di Inventory namun ikut terhitung di Dashboard).
2. **Limit query & masking error `useDashboardStats`**: query `barang_masuk` dan `barang_keluar` tidak dipaginate (rawan terpotong di batas 1.000 baris PostgREST); jika `barang_masuk` error tapi `surat_jalan` berhasil, error disembunyikan tanpa `reportErrorToServer`. Fallback `surat_jalan` juga tidak memfilter SJ `1` & `2`.
3. **Tidak memakai `HttpErrorView` pada error query**: `DashboardPage` dan `InventoryPage` tidak menangkap state `error` dari React Query untuk ditampilkan via `HttpErrorView`.
4. **Akses `QuickEntryPanel` untuk publik**: tombol "Mulai Pengeluaran" (`Alt+M`) tetap muncul di Dashboard publik; user mengisi seluruh wizard terlebih dahulu lalu baru terlempar ke `/login` saat navigasi ke `/entry`.
5. **Validasi & risiko kolisi di `InventoryTable` / `products/api.ts`**:
   - Kode otomatis `BRG-${100..999}` hanya punya 900 kemungkinan nilai.
   - `InventoryTable` memakai `message` statis AntD (bukan `App.useApp()`), tidak membatasi `stok >= 0`, dan `rowKey` tabel outbound (`${transactionId}-${itemId}`) rawan duplikat bila ada `itemId` sama dalam 1 transaksi.
6. **Hardcode warna & dead code**: `DashboardPage` & `InventoryPage` masih memiliki beberapa warna hex statis; `QuickPanel.tsx` punya `<Text style={{ display: "none" }}>`; `TABLES.vProductsFull` & `TABLES.vLowStock` didefinisikan di `constants.ts` tapi tidak dipakai; `src/mocks/products.ts` masih berisi data sembako (bukan material MEP/konstruksi).
7. **Mock timezone**: `src/mocks/dashboard.ts` memakai UTC (`toISOString()`) sedangkan mock entries/exits memakai `dayjs()` lokal; `getMockDashboardStats` belum menghitung `inbound30Days` & `outbound30Days`.

---

## 5. Pengujian Terkait

- `tests/unit/pages/dashboard-and-analytics-access.test.tsx`
- `tests/unit/pages/inventory-crud-barang.test.tsx`
- `tests/integration/01-master-data.test.ts`
