# 04 — Monitoring SPB, PO, Surat Jalan, Perjalanan Barang & BQ vs SPB

> **Pertanyaan terbuka & keputusan terkait fitur ini**: [`../questions/04-spb-monitoring-bq.md`](../questions/04-spb-monitoring-bq.md)
> **Sumber kebenaran tunggal**: Seluruh detail, aturan domain, cache, perjalanan barang (analitik SPB), dan pencocokan BQ vs SPB **hanya dicatat di file ini** — ketiganya adalah **satu kesatuan fitur** dan terpisah dari [`05-work-progress.md`](./05-work-progress.md).

---

## 1. Tujuan Fitur

Satu alur pengadaan barang proyek dari pengajuan hingga tiba di lokasi & kecukupannya terhadap BQ:
1. **Monitoring SPB (`/monitoring-spb`, `/monitoring-spb/detail`, `/monitoring-spb/item/:id`)**: Melacak dokumen SPB, PO, dan Surat Jalan (publik tanpa status `"belum di proses"`; login lengkap + edit judul).
2. **Perjalanan Barang / Analitik SPB (`/monitoring-spb/analytics`, khusus Super User)**: Ringkasan eksekutif (4 KPI, bar distribusi status, timeline spline SPB Terkirim vs Barang Datang SJ, rata-rata lama proses).
3. **BQ vs SPB per Area (`/monitoring-spb/analytics/area/:zoneKey`, `.../spb/:noSpb`, khusus Super User)**: Mengukur berapa persen item BQ yang sudah tercakup oleh SPB, menakar kecukupan kuantitas SPB terhadap BQ (termasuk multi-SPB & beda satuan sebagai target prediksi), serta menampilkan klasifikasi 3 warna (`in_current_bq` hijau, `in_other_bq` kuning, `not_in_bq` merah) dan tabel perbandingan BQ.

---

## 2. Aturan Data Domain Wajib (Invariants)

1. **Satu Nomor SPB Boleh Memiliki Lebih dari Satu Judul Berbeda**:
   - Dalam data operasional nyata di tabel `spb`, satu `no_spb` sah memiliki beberapa `judul_spb` berbeda (contoh nyata: `no_spb = "95"` memiliki dua card terpisah: `"Besi Siku & UNP"` dan `"Pipa Refrigent Single Split"`).
   - **DILARANG KERAS** melempar error atau menganggap data tidak konsisten karena multi-judul.
   - Identitas unik card SPB adalah pasangan **`(no_spb, judul_spb)`** (`SPB_${spbNo}::${spbTitleRaw ?? ""}`).
   - Pada `/monitoring-spb/detail?spb=...&judul=...`: jika `judul` diberikan → tampilkan hanya baris yang cocok; jika tidak diberikan → tampilkan semua baris dengan `no_spb` tersebut tanpa error.
2. **Isolasi Sumber Data Detail SPB**:
   - Detail card SPB hanya mengambil baris dari tabel `spb` (tidak menggandakan baris `surat_jalan`).
   - Nomor SPB lain tidak boleh tercampur meskipun judulnya sama (mis. SPB `37` vs SPB `38`).
3. **Aturan Surat Jalan**:
   - Surat Jalan nomor **`1`** dan **`2`** diabaikan pada card/detail Monitoring SPB (`IGNORED_SURAT_JALAN = ["1", "2"]`), tetapi **tetap tercatat** di `spbStatusCache` / Analitik.
   - Penempatan baris SJ (`getSjTarget`): punya `id_spb` → card SPB; tanpa `id_spb`, punya `id_po` → card PO; tanpa keduanya → card Surat Jalan.
   - **Keputusan pemilik proyek (`ANL-1`)**: Status `Material On Site` di BQ vs SPB **wajib mengacu pada `surat_jalan`**, karena SJ adalah satu-satunya bukti barang sudah mau datang / datang. *(Masih perlu konfirmasi apakah SJ `1` & `2` ikut dihitung atau diabaikan di `ANL-6`.)*
4. **Akses Publik & Link Sumber**:
   - Status `"belum di proses"` (trim + case-insensitive) hanya boleh dilihat user login (`canViewRestrictedSpb`).
   - Semua URL `source_file` (SPB, PO, SJ) wajib lolos `toSafeExternalUrl` (`https:` only) lewat `SourceFileLink`.
5. **Arah Desain BQ vs SPB (Keputusan Pemilik Proyek)**:
   - **`ANL-2` (Prediksi Kecukupan SPB vs BQ)**: Tujuan utama modul BQ vs SPB adalah membantu menerka apakah kuantitas yang sudah diajukan di SPB sudah cukup atau masih kurang dibanding kebutuhan BQ (termasuk saat ada multi-SPB atau perbedaan satuan).
   - **`ANL-3` (Kolom `ACCTUAL`)**: Sumber data nantinya berasal dari tabel baru **`final_account`** — ditahan dulu hingga tabel dibuat.
   - **`ANL-4` (`Akurasi AI`)**: Skor `Akurasi AI` dipertahankan untuk menunjukkan kedekatan prediksi sistem terhadap kondisi nyata di lapangan (`100%` = validasi ahli lapangan sebagai acuan kalibrasi).
   - **`ANL-5` (Pembersihan Dead Code & Double-Count)**: File tak terpakai boleh dihapus (khususnya `AreaAnalyticsMenuButton.tsx`).

---

## 3. File Utama & Rute

### A. Monitoring SPB & Shared Status Cache
- **Halaman**: `src/features/spb/spb-monitoring/pages/MonitoringSPBPage.tsx`, `MonitoringSPBDetailPage.tsx`, `MonitoringSPBItemDetailPage.tsx`
- **Aturan & API**: `api.ts`, `accessRules.ts`, `suratJalanRules.ts`, `types.ts`, `index.ts` *(tabel `public.spb` memiliki kolom nullable `kategori` dengan 6 nilai resmi sesuai sheet `Monitoring Atiara`: `'OFFICE' | 'ALAT KERJA' | 'MATERIAL BANTU' | 'INSTALASI' | 'ARMATURE' | 'MATERIAL UTAMA'`, lihat [`PEDOMAN_KATEGORI_SPB.md`](../research/PEDOMAN_KATEGORI_SPB.md) dan migrasi `supabase/migrations/20261231_update_spb_kategori_taxonomy.sql`)*
- **Hooks**: `useMonitoringSPB.ts`, `useMonitoringSPBDetail.ts`, `hooks/useSPBItem.ts`, `hooks/useMonitoringSPBFilter.ts`, `hooks/useEditDocumentTitle.ts`
- **Utils**: `utils/groupMonitoringData.ts`, `filterAndSortSpb.ts`, `mapDetailRows.ts`, `statusHelpers.ts`, `titleOverrides.ts`
- **Komponen**: `MonitoringSPBHeader.tsx`, `MonitoringSPBRecentList.tsx`, `MonitoringSPBToolbar.tsx`, `MonitoringSPBCard.tsx`, `EditDocumentTitleModal.tsx`, `MonitoringDetailHeader.tsx`, `MonitoringDetailTable.tsx`, `ItemDetailRowsBuilder.tsx`, `SourceFileLink.tsx`
- **Shared Cache**: `src/features/spb/shared/spbStatusCache.ts` (v3, TTL 5 menit, scope `restricted` vs `public`)
- **Dead Code**: `useSPBItemDetail.ts`

### B. Perjalanan Barang (Analitik SPB) & BQ vs SPB
- **Halaman**: `src/features/spb/analytics-spb/pages/SpbAnalyticsPage.tsx`, `SpbAreaBqAnalyticsPage.tsx`, `SpbAreaBqSpbDetailPage.tsx`
- **Hooks**: `useSpbAnalytics.ts`, `useBqCoverage.ts`, `hooks/useContainerWidth.ts`, `hooks/zoom/useZoom.ts`
- **Cache & Matcher**: `cache/bqCoverageCache.ts` (L1 memori + L2 IndexedDB `admin-gudang-metadata-cache`, v5, TTL 10 menit, SWR, singleflight, `BroadcastChannel`), `utils/spbBqMatcher.ts`
- **Komponen**: `SpbAnalyticsButton.tsx` (FAB draggable di `MonitoringSPBPage`), `SpbbarChart.tsx`, `SpbTimelineChart.tsx`, `components/zoom/ZoomControls.tsx`
- **Dead Code (siap dihapus per `ANL-5`)**: `components/AreaAnalyticsMenuButton.tsx`

---

## 4. Cara Kerja Nyata

- **Grouping SPB (`groupMonitoringData.ts`)**: PO terhubung via `spb.po` (`id_po`) atau `po.id_spb`; nomor PO unik digabung koma (`combinedPo`). Status card: `Selesai` → `Datang` → `Sudah PO` → `Belum Diproses` → `Belum PO`.
- **Edit Judul (`updateDocumentTitle`)**: menulis ke `localStorage["spb-po-title-overrides"]` terlebih dahulu, lalu `UPDATE` tabel `spb`/`po`, kemudian `invalidateOnMutation(appQueryClient, "spb-update", invalidateSpbStatusCache)`.
- **`spbStatusCache.ts`**: menggabungkan `spb`, `po`, dan `surat_jalan` (termasuk SJ `1` & `2`) dengan pengayaan silang. `selectSpbOnlyEntries` mencegah hitung ganda pada bar/KPI; `selectArrivalEntries` memprioritaskan `sumber === "sj"` bila tersedia.
- **`useSpbAnalytics` & Zoom Chart**: timeline menghitung `no_spb` unik per `tgl_spb` (SPB Terkirim) dan baris `sj` datang (Barang Datang), zoom `0.5x–4x`, spline monoton anti-tumpuk label.
- **`spbBqMatcher.ts`**: pencocokan heuristik rule-based memakai regex alias 9 zona (`ZONE_PATTERNS`), filter non-BQ per item, hint `bagian_pekerjaan`, sinonim & ekuivalensi dimensi (inci ↔ mm, `AxB`), matching 1-to-1 (`bestSpb`), skor confidence (`55–99%`), dan klasifikasi 3 warna (`in_current_bq`, `in_other_bq`, `not_in_bq`).

---

## 5. Temuan, Risiko & Bug Aktif

### Monitoring SPB & `spbStatusCache`
1. **[TINGGI] `titleOverrides` & silent error**: `updateDocumentTitle()` menulis ke `localStorage` sebelum DB selesai, lalu `useEditDocumentTitle.ts` menelan error (`catch {}`). Jika DB gagal, klik card mengirim `?judul=<baru>` → detail kosong. Card multi-PO (`"PO1, PO2"`) mengirim string gabungan yang tidak cocok di DB; `originalTitle` kosong berisiko menimpa semua judul lain pada `no_spb` yang sama.
2. **[TINGGI - RLS] Potensi kebocoran PO/SJ publik**: `po` & `surat_jalan` terbuka `SELECT using (true)` untuk `anon`, sehingga `hiddenSpbIds` dari SPB `"belum di proses"` selalu kosong di sisi klien `anon`.
3. **[SEDANG] Ketidakcocokan card vs detail `judul_spb = NULL`**: di `groupMonitoringData.ts`, baris `NULL` diwariskan ke judul pertama meski `no_spb` punya ≥2 judul; di `filterSpbRowsByTitle`, fallback hanya aktif bila `nonEmptyTitles.size === 1`.
4. **[SEDANG] Inkonsistensi status lintas tampilan**: `spbStatusCache` memperkaya kedatangan `spb` dari `surat_jalan`, sedangkan `groupMonitoringData` & `fetchDetailBySpb` tidak; `mapSjRow` fallback `tanggal_surat_jalan` sedangkan `mapSingleSjItem` tidak; `mapPoRow` tidak menghitung `Datang Sesuai/Kurang/Lebih`; `fetchSingleItemById(id, "sj")` tidak memblokir akses langsung SJ `1` & `2`.
5. **[SEDANG] Paginasi tanpa `ORDER BY`**: `fetchAllRows` memanggil `.range(...)` tanpa `.order("id")` (rawan duplikat/terlewat >1.000 baris, berhenti diam-diam di 100.000 baris).
6. **[RENDAH] Performa & kebersihan**: loop `O(P × S)` di `groupMonitoringData.ts`; `useMonitoringSPB` dan `spbStatusCache` fetch mentah terpisah; `opts.signal` tidak diteruskan ke `buildCache`; `MonitoringDetailTable.tsx:26` hardcode `#8c8c8c`; tab `"Datang"` mencampur `"Datang"` & `"Selesai"`; `spbStatusCache.ts` mengimpor `invalidateBqCoverageCache` (`shared → analytics-spb`); `useSPBItemDetail.ts` dead code.

### Perjalanan Barang (Analitik SPB) & BQ vs SPB
1. **[TINGGI - Sesuai `ANL-1`] Sumber kedatangan `bqCoverageCache` belum membaca `surat_jalan`**: saat ini hanya query `spb` + join `po`, sehingga status `Material On Site` belum mematuhi keputusan `ANL-1` (wajib mengacu pada `surat_jalan`).
2. **[SEDANG - Sesuai `ANL-5`] Double-count di `SpbAnalyticsButton.tsx`**: cincin conic-gradient & tooltip menjumlahkan `Diajukan + Sudah PO (termasuk sudah datang) + Sudah Datang` sehingga `itemsArrived` terhitung 2×.
3. **[SEDANG] Abaikan `judul_spb` saat highlight tab BQ**: `SpbAreaBqSpbDetailPage` hanya membandingkan `matchedSpbNo === currentNoSpb`.
4. **[SEDANG - Target `ANL-2`] Tag `CUKUP`/`KURANG` & matching 1-to-1**: masih membandingkan 1 baris SPB terhadap BQ tanpa konversi satuan atau akumulasi multi-SPB.
5. **[RENDAH] Cache & detail minor**: `refreshSnapshotInBackground` belum memakai guard `totalBqItems > 0`; query `["spb-area-bq-rows-for-detail"]` berada di luar `bqCoverageCache` & `QUERY_KEYS`; `fetchBqRows` tidak meneruskan `abortSignal`; typo header `"ACCTUAL"` (ditahan per `ANL-3`); duplikasi `"ls"`/`"gtray"` di `STOPWORDS`; `AreaAnalyticsMenuButton.tsx` siap dihapus per `ANL-5`; nama file `SpbbarChart.tsx` huruf kecil `b`.

---

## 6. Pengujian Terkait

- `tests/unit/hooks/suratJalanRules.test.ts`
- `tests/unit/hooks/useMonitoringSPB.test.tsx`, `useMonitoringSPB-grouping.test.tsx`, `useMonitoringSPBdetail.test.tsx`
- `tests/unit/pages/monitoring-spb*.test.tsx`
- `tests/unit/spb/strict-spb-matching.test.ts`, `spb-status-cache-analytics.test.tsx`, `spb-bq-coverage.test.tsx`
- `tests/integration/03-spb-po-relation.test.ts`, `04-spb-monitoring.test.ts`
