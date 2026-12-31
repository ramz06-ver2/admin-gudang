# 03 — Barang Masuk, Pengeluaran Barang, Stock Opname & Reports

> **Pertanyaan terbuka terkait fitur ini**: [`../questions/03-stock-movement-reports.md`](../questions/03-stock-movement-reports.md)
> **Sumber kebenaran tunggal**: Seluruh detail `stock-in`, `ProductCreatePage`, `stock-out`, `stock-opname`, `reports`, dan duplikasi root `features/` hanya dicatat di file ini.

---

## 1. Tujuan & Status Implementasi

| Modul | Status | Rute | Akses | Tujuan |
|---|---|---|---|---|
| **Barang Masuk** (`ProductCreatePage.tsx`) | Aktif *(salah folder)* | `/products/create` | Login (`edit_data`) | Menambah stok masuk pada barang yang **sudah terdaftar** di master `barang` lewat RPC `receive_stock`. |
| **Folder `src/features/stock-in/`** | Placeholder + orphan | *Tidak ada route* | — | Berisi `api.ts` (0 B), `StockInListPage.tsx` (0 B), dan `useStockEntryMutations.ts` (orphan, salah skema). |
| **Pengeluaran Barang** (`stock-out`) | Aktif | `/entry` | Login (`edit_data`) | Mencatat barang keluar oleh pekerja untuk jenis pekerjaan & lokasi tertentu (`Breakdown` / `Non Breakdown`) via RPC `issue_stock`. |
| **Stock Opname** (`stock-opname`) | Belum dibuat (0 B) | *Tidak ada route* | — | Placeholder pencocokan stok fisik vs stok sistem. |
| **Laporan / Reports** (`reports`) | Belum dibuat (0 B) | *Tidak ada route* | — | Placeholder laporan terpadu & ekspor PDF/Excel. |

---

## 2. File Utama

- **Barang Masuk (aktif)**: `src/features/products/pages/ProductCreatePage.tsx` (resource Refine `barang_masuk`, label `"Tambah Barang Masuk"`).
- **Barang Masuk (placeholder/orphan)**: `src/features/stock-in/api.ts` (0 B), `pages/StockInListPage.tsx` (0 B), `useStockEntryMutations.ts`.
- **Pengeluaran Barang**:
  - `src/features/stock-out/pages/EntryPage.tsx`
  - `src/features/stock-out/components/SetupWizard.tsx`
  - `src/features/stock-out/hooks/useEntryFlow.ts` (dipakai hanya di `DashboardPage` untuk wizard `Alt+M`)
  - `src/features/stock-out/usePersons.ts`, `useStockExits.ts`, `constants.ts`
  - `src/features/stock-out/api.ts` (0 B)
- **Placeholder kosong**: `src/features/stock-opname/*` (0 B), `src/features/reports/*` (0 B), serta **10 file 0-byte duplikat** di folder root `features/`.

---

## 3. Cara Kerja Nyata

### A. Pengeluaran Barang (`stock-out`)
1. Masuk via `/entry` atau dari `QuickEntryPanel` (`Alt+M`) di Dashboard.
2. `SetupWizard` (3 langkah):
   - **Pekerja (`person`)**: dari tabel Supabase `pekerja` (`usePersons`, urut `nama_pekerja ASC`).
   - **Jenis Pekerjaan (`job`)**: statis `JOB_TYPES` (`Mechanical`, `Electrical`, `HVAC`, `Ducting`).
   - **Lokasi (`workplace`)**: statis `WORKPLACE_OPTIONS` yang diimpor dari **`src/mocks/entry.ts`** (`Tamra`, `Royal Ville`, `Wellness`, `President Suite`).
3. Input item di `EntryPage`: pencarian via `useProductSearch` (pintasan `/` untuk fokus), validasi stok `<= 0` atau melebihi stok tersedia, toggle `isBreakdown` (default `true`), dan `DatePicker` (`Hari Ini` / `Kemarin`).
4. Simpan (`Ctrl+Enter` atau tombol Simpan): cek `requirePermission("edit_data", ...)`, gabung tujuan lewat `formatIssueDestination(workplaceName, jobName)` → `"Royal Ville (HVAC)"`, lalu panggil RPC atomik **`issue_stock`** (`p_items`, `p_person`, `p_destination`, `p_breakdown`).
5. Sukses → `invalidateOnMutation(queryClient, "stock-out")` → navigasi ke `/dashboard`. Error → `reportErrorToServer`.
6. **Pembacaan riwayat (`useStockExits`)**: query `barang_keluar` urut `created_at DESC`, default **`limit(50)` baris mentah**, auto-refetch 30 detik, lalu dikelompokkan per `nomor_transaksi` oleh `mapStockExits` (`src/shared/lib/mappers.ts`).

### B. Barang Masuk (`ProductCreatePage.tsx`)
1. Cari barang via `useProductSearch`, isi `jumlah`, `tanggal_pengiriman`, opsional `merk` & `spesifikasi`.
2. Cek `requirePermission("edit_data", ...)` → panggil RPC atomik **`receive_stock`** (`p_product_id`, `p_quantity`, `p_date`, `p_merk`, `p_spesifikasi`).
3. `invalidateOnMutation(queryClient, "stock-in")`. Daftar *"Baru Saja Ditambahkan"* hanya state lokal in-memory (hilang saat refresh).

### C. Export / PDF
- Tidak ada export di `stock-in`, `stock-out`, `stock-opname`, maupun `reports`.
- Paket `jspdf` dan `jspdf-autotable` terpasang di `package.json` tetapi **belum dipakai di mana pun**.

---

## 4. Temuan, Risiko & Bug Aktif

1. **[KRITIS] `selectedDate` di `EntryPage.tsx` tidak dikirim ke RPC `issue_stock`**: UI menyediakan `DatePicker` dan tombol `Hari Ini` / `Kemarin`, namun `handleFinish()` tidak menyertakan tanggal ke argumen RPC. Backdate kemungkinan besar selalu tersimpan sebagai waktu server saat ini.
2. **[TINGGI] `useStockEntryMutations.ts` salah skema & melanggar aturan error**: insert langsung ke `barang_masuk` memakai kolom Inggris (`product_id`, `quantity`, `date`, dll.) padahal tabel memakai kolom Indonesia (`jumlah_barang_masuk`, `tanggal_pengiriman`), tidak memakai RPC `receive_stock`, dan menampilkan `error.message` mentah.
3. **[SEDANG] Bug timezone UTC di `mapStockExits` (`src/shared/lib/mappers.ts`)**: memakai `created.toISOString().split("T")[0]` dan `.slice(11, 16)`, sehingga tanggal/jam transaksi bergeser 7–8 jam dari waktu lokal Indonesia.
4. **[SEDANG] `limit(50)` sebelum grouping di `useStockExits`**: membatasi 50 baris item DB, bukan 50 transaksi, sehingga badge & total transaksi di `InventoryPage` tidak akurat bila data > 50 baris. Pada `USE_MOCK=true`, filter `onlyToday`/`days`/`breakdown`/`limit` juga tidak diterapkan.
5. **Ketergantungan produksi pada mock**: `src/features/stock-out/constants.ts` mengimpor `WORKPLACE_OPTIONS` langsung dari `src/mocks/entry.ts`.
6. **Duplikasi logic & kepatuhan `AGENTS.md`**:
   - `EntryPage.tsx` tidak memakai `useEntryFlow.ts` (banyak state di `useEntryFlow.ts` jadi dead code).
   - `ProductCreatePage.tsx` masih menggunakan `any`, menampilkan `err?.message` mentah, hardcode warna terang (`#1677ff15`, `#1677ff`, `#52c41a`), dan belum memiliki unit test perilaku.
7. **Duplikasi folder kosong**: root `features/` berisi 10 file 0-byte yang berada di luar `tsconfig.app.json` (`"include": ["src", "tests"]`).

---

## 5. Pengujian Terkait

- `tests/unit/pages/entry-page.test.tsx`
- `tests/integration/02-movemnet.test.ts`
