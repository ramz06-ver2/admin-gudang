# 05 — Progress Pekerjaan (9 Zona Bangunan)

> **Pertanyaan terbuka & keputusan terkait fitur ini**: [`../questions/05-work-progress.md`](../questions/05-work-progress.md)
> **Sumber kebenaran tunggal**: Fitur Progress Pekerjaan adalah **modul terpisah** dari SPB / Perjalanan Barang / BQ vs SPB ([`04-spb-monitoring-bq.md`](./04-spb-monitoring-bq.md)). Seluruh detail Progress Pekerjaan hanya dicatat di file ini.

---

## 1. Tujuan Fitur

- Visualisasi bubble interaktif **9 zona bangunan proyek** dari tabel Supabase `progress_pekerjaan` di rute `/progress-pekerjaan`.
- Menyediakan drawer detail zona untuk melihat/simulasi progress per zona dan per divisi (`bagian_pekerjaan`), serta mencari daftar item pekerjaan.
- Menyediakan modal ringkasan finansial **Final Account** beserta ekspor Excel ringkasan per zona.
- **Keputusan Akses (`WP-5`)**: Untuk sementara tetap **eksklusif untuk Super User** (menunggu pembaruan pemilik proyek di masa depan).
- **Pemisahan Domain (`WP-1`)**: Progress Pekerjaan **tidak** digabungkan dengan alur SPB.

---

## 2. File Utama & Rute

- **Rute**: `/progress-pekerjaan` (khusus `superuser`)
- **Halaman**: `src/features/work-progress/pages/WorkProgressPage.tsx`
- **API, Constants & Types**: `api.ts`, `constants.ts` (`CANONICAL_BUILDINGS`), `types.ts`
- **Hook & Utils**: `useWorkProgress.ts`, `utils/workProgressCalculations.ts`
- **Komponen**: `BubbleStage.tsx`, `ZoneDetailDrawer.tsx`, `FinalAccountModal.tsx`

### 9 Zona Area Bangunan Resmi (Dikonfirmasi `WP-3`)
**Tamra**, **Vanna**, **Arrival**, **Genset**, **Pressuite**, **Royal Villa**, **Site Plan**, **Wellness**, **Elevator**.

---

## 3. Cara Kerja Nyata

- **Bubble Stage**: selalu merender 9 zona kanonik (+ zona ekstra bila ada nama `bangunan` lain di DB) dengan radius eksponensial (`Math.pow(progress / 100, 1.3)`), responsif `<640px` (grid 3×3), `640–1023px` (arc tablet), `>=1024px` (arc desktop).
- **Perhitungan**: progress DB dirata-rata aritmatika sederhana tanpa bobot anggaran; override divisi dirata-rata tertimbang oleh `totalBudget`. `realizedValue = Math.round(totalBudget * (progress / 100))`. *(Rumus resmi menunggu data proyek per `WP-2`.)*
- **Penyimpanan**: seluruh override progress & rename zona disimpan lokal di `localStorage["admin-stock-work-progress-overrides-v1"]`. Belum ada mutasi tulis ke tabel `progress_pekerjaan` di `api.ts` (RLS tulis Super User sendiri sudah ada, lihat [`01-auth-rbac.md`](./01-auth-rbac.md)).
- **`ZoneDetailDrawer`**: edit nama zona, slider zona/divisi, dan daftar item BQ (maks. `80` baris tampil).
- **`FinalAccountModal`**: KPI finansial & progress tertimbang + export Excel (`final-account-progress-pekerjaan.xlsx`, 1 sheet ringkasan zona + total; perubahan format ditahan per `WP-4`).

---

## 4. Temuan, Risiko & Bug Aktif

1. **Belum persist ke database**: seluruh edit/rename masih lokal di `localStorage` *(menunggu kejelasan `WP-6` apakah memang sengaja lokal sampai data resmi masuk)*.
2. **Inkonsistensi rumus agregasi**: DB memakai rata-rata sederhana, override divisi memakai rata-rata tertimbang `totalBudget`. `updateZoneProgress` menghapus semua override divisi; `updateDivisionProgress` mengunci divisi lain ke `localStorage` *(rumus resmi menunggu `WP-2`)*.
3. **Normalisasi zona ketat**: memakai `trim().toLowerCase()` ketat (tidak mengenali alias/typo seperti `wellnes`, `presiden suite`, `lift`) *(menunggu konfirmasi kebersihan data di `WP-7`)*.
4. **UX & error handling**:
   - Tombol simulasi `"Acak"` tampil di produksi *(menunggu konfirmasi `WP-6`)*.
   - `ZoneDetailDrawer` memotong item di 80 baris tanpa pagination.
   - `filterWorkItems` hanya substring `.includes` (bukan `matchesSmartQuery`).
   - `completedZones` menghitung zona 100% meski `itemCount === 0`.
   - `fetchAllWorkProgressRows` membungkus error menjadi `new Error(error.message)` sehingga kode HTTP asli Supabase hilang saat masuk ke `HttpErrorView`.
   - Koordinat zona ekstra (>9) berpotensi bertumpuk dengan bubble lain atau tombol `Final Account`.
   - Export Excel baru 1 sheet ringkasan zona *(ditahan per `WP-4`)*.

---

## 5. Pengujian Terkait

- `tests/unit/pages/work-progress-page.test.tsx`
- `tests/unit/work-progress/use-work-progress.test.tsx`
- `tests/unit/work-progress/work-progress-calculations.test.ts`
