-- ============================================================================
-- UPLOAD 6 PO BARU KE TABEL public.po & LINK public.spb.id_po
-- Dibuat pada: 2026-12-28T03:12:40.872Z
-- Sumber     : cjs/add_po.json (id 873 s/d 921)
-- Ringkasan  :
--   * PO 54    : 11 baris (id 873-883) -> SPB 92#R1
--   * PO 57 R1 : 12 baris (id 884-895) -> SPB 92#R1 (versi Rev.1)
--   * PO 61    : 12 baris (id 896-907) -> SPB 38#R1 & 39#R1 (2 item id_spb NULL)
--   * PO 68    :  5 baris (id 908-912) -> SPB 52 (1 item id_spb NULL, 4 tumpang tindih PO 70)
--   * PO 71    :  7 baris (id 913-919) -> SPB 54 & 53
--   * PO 103   :  2 baris (id 920-921) -> SPB 100
-- TOTAL      : 49 INSERT public.po | 42 UPDATE public.spb (aman) | 4 UPDATE (dikomentari)
-- CATATAN    :
--   * Kolom id memakai OVERRIDING SYSTEM VALUE (GENERATED ALWAYS AS IDENTITY).
--   * source_file masih NULL karena 6 PDF belum ditemukan di Drive yang terhubung.
--   * Semua operasi dibungkus BEGIN ... COMMIT agar rollback otomatis jika error.
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- BAGIAN 1: INSERT 49 BARIS PO BARU KE public.po (id 873 s/d 921)
-- ----------------------------------------------------------------------------
INSERT INTO public.po (
  id,
  no_po,
  tanggal_po,
  nama_barang_po,
  nama_supplier,
  id_spb,
  material_datang_tgl,
  material_datang_qty,
  material_datang_satuan,
  id_surat_jalan,
  keterangan,
  judul_po,
  source_file
)
OVERRIDING SYSTEM VALUE
VALUES
  (873, '54', '2026-12-11', 'Pipa Tembaga Denji ASTM B280 @5.8M Dia. 1-5/8" (41,28 mm)', 'PT. PRIMA KARYA AGUNG', 1225, NULL, NULL, NULL, NULL, '15 btg (di SPB 92#R1 tertulis 1 3/4" / dia. 44.5mm)', NULL, 'https://drive.google.com/file/d/1PpshrV591RGypLyJODKrofwjsgF2DBzE/view?usp=drivesdk'),
  (874, '54', '2026-12-11', 'Pipa Tembaga Denji ASTM B280 @5.8M Dia. 1-1/2" (38,10 mm)', 'PT. PRIMA KARYA AGUNG', 1226, NULL, NULL, NULL, NULL, '12 btg', NULL, 'https://drive.google.com/file/d/1PpshrV591RGypLyJODKrofwjsgF2DBzE/view?usp=drivesdk'),
  (875, '54', '2026-12-11', 'Pipa Tembaga Denji ASTM B280 @5.8M Dia. 1-1/4" (31,75 mm)', 'PT. PRIMA KARYA AGUNG', 1227, NULL, NULL, NULL, NULL, '25 btg', NULL, 'https://drive.google.com/file/d/1PpshrV591RGypLyJODKrofwjsgF2DBzE/view?usp=drivesdk'),
  (876, '54', '2026-12-11', 'Pipa Tembaga Denji ASTM B280 @5.8M Dia. 1-1/8" (28,58 mm)', 'PT. PRIMA KARYA AGUNG', 1228, NULL, NULL, NULL, NULL, '64 btg', NULL, 'https://drive.google.com/file/d/1PpshrV591RGypLyJODKrofwjsgF2DBzE/view?usp=drivesdk'),
  (877, '54', '2026-12-11', 'Pipa Tembaga Denji ASTM B280 @5.8M Dia. 1" (25,40 mm)', 'PT. PRIMA KARYA AGUNG', 1229, NULL, NULL, NULL, NULL, '6 btg', NULL, 'https://drive.google.com/file/d/1PpshrV591RGypLyJODKrofwjsgF2DBzE/view?usp=drivesdk'),
  (878, '54', '2026-12-11', 'Pipa Tembaga Denji ASTM B280 @5.8M Dia. 7/8" (22,23 mm)', 'PT. PRIMA KARYA AGUNG', 1230, NULL, NULL, NULL, NULL, '31 btg', NULL, 'https://drive.google.com/file/d/1PpshrV591RGypLyJODKrofwjsgF2DBzE/view?usp=drivesdk'),
  (879, '54', '2026-12-11', 'Pipa Tembaga Denji ASTM B280 @15M 3/4" (19,05 mm)', 'PT. PRIMA KARYA AGUNG', 1231, NULL, NULL, NULL, NULL, '22 roll', NULL, 'https://drive.google.com/file/d/1PpshrV591RGypLyJODKrofwjsgF2DBzE/view?usp=drivesdk'),
  (880, '54', '2026-12-11', 'Pipa Tembaga Denji ASTM B280 @15M 5/8" (15,88 mm)', 'PT. PRIMA KARYA AGUNG', 1232, NULL, NULL, NULL, NULL, '23 roll', NULL, 'https://drive.google.com/file/d/1PpshrV591RGypLyJODKrofwjsgF2DBzE/view?usp=drivesdk'),
  (881, '54', '2026-12-11', 'Pipa Tembaga Denji ASTM B280 @15M 1/2" (12,70 mm)', 'PT. PRIMA KARYA AGUNG', 1233, NULL, NULL, NULL, NULL, '26 roll', NULL, 'https://drive.google.com/file/d/1PpshrV591RGypLyJODKrofwjsgF2DBzE/view?usp=drivesdk'),
  (882, '54', '2026-12-11', 'Pipa Tembaga Denji ASTM B280 @15M 3/8" (9,53 mm)', 'PT. PRIMA KARYA AGUNG', 1234, NULL, NULL, NULL, NULL, '28 roll', NULL, 'https://drive.google.com/file/d/1PpshrV591RGypLyJODKrofwjsgF2DBzE/view?usp=drivesdk'),
  (883, '54', '2026-12-11', 'Pipa Tembaga Denji ASTM B280 @15M 1/4" (6,35 mm)', 'PT. PRIMA KARYA AGUNG', 1235, NULL, NULL, NULL, NULL, '14 roll', NULL, 'https://drive.google.com/file/d/1PpshrV591RGypLyJODKrofwjsgF2DBzE/view?usp=drivesdk'),
  (884, '57 R1', '2026-12-21', 'Isolasi Pipa Tembaga Armaflex Tebal 19 mm P.2M Dia. 1-5/8" x 19 mm x 2 M', 'PT. BRAVOINDO PERKASA JAYA', 1236, NULL, NULL, NULL, NULL, '76 btg (Rev.1: gabungan 1-5/8" 40 btg [id_spb 1236] + 1-1/2" 36 btg [id_spb 1237])', NULL, 'https://drive.google.com/file/d/1EqsWMvKX_bl4mshJIOalMkKyXRubTTce/view?usp=drivesdk'),
  (885, '57 R1', '2026-12-21', 'Isolasi Pipa Tembaga Armaflex Tebal 19 mm P.2M Dia. 1-1/4" x 19 mm x 2 M', 'PT. BRAVOINDO PERKASA JAYA', 1238, NULL, NULL, NULL, NULL, '75 btg', NULL, 'https://drive.google.com/file/d/1EqsWMvKX_bl4mshJIOalMkKyXRubTTce/view?usp=drivesdk'),
  (886, '57 R1', '2026-12-21', 'Isolasi Pipa Tembaga Armaflex Tebal 19 mm P.2M Dia. 1-1/8" x 19 mm x 2 M', 'PT. BRAVOINDO PERKASA JAYA', 1239, NULL, NULL, NULL, NULL, '192 btg', NULL, 'https://drive.google.com/file/d/1EqsWMvKX_bl4mshJIOalMkKyXRubTTce/view?usp=drivesdk'),
  (887, '57 R1', '2026-12-21', 'Isolasi Pipa Tembaga Armaflex Tebal 19 mm P.2M Dia. 1" x 19 mm x 2 M', 'PT. BRAVOINDO PERKASA JAYA', 1240, NULL, NULL, NULL, NULL, '18 btg', NULL, 'https://drive.google.com/file/d/1EqsWMvKX_bl4mshJIOalMkKyXRubTTce/view?usp=drivesdk'),
  (888, '57 R1', '2026-12-21', 'Isolasi Pipa Tembaga Armaflex Tebal 19 mm P.2M Dia. 7/8" x 19 mm x 2 M', 'PT. BRAVOINDO PERKASA JAYA', 1241, NULL, NULL, NULL, NULL, '93 btg', NULL, 'https://drive.google.com/file/d/1EqsWMvKX_bl4mshJIOalMkKyXRubTTce/view?usp=drivesdk'),
  (889, '57 R1', '2026-12-21', 'Isolasi Pipa Tembaga Armaflex Tebal 19 mm P.2M Dia. 3/4" x 19 mm x 2 M', 'PT. BRAVOINDO PERKASA JAYA', 1242, NULL, NULL, NULL, NULL, '165 btg', NULL, 'https://drive.google.com/file/d/1EqsWMvKX_bl4mshJIOalMkKyXRubTTce/view?usp=drivesdk'),
  (890, '57 R1', '2026-12-21', 'Isolasi Pipa Tembaga Armaflex Tebal 19 mm P.2M Dia. 5/8" x 19 mm x 2 M', 'PT. BRAVOINDO PERKASA JAYA', 1243, NULL, NULL, NULL, NULL, '173 btg', NULL, 'https://drive.google.com/file/d/1EqsWMvKX_bl4mshJIOalMkKyXRubTTce/view?usp=drivesdk'),
  (891, '57 R1', '2026-12-21', 'Isolasi Pipa Tembaga Armaflex Tebal 19 mm P.2M Dia. 1/2" x 19 mm x 2 M', 'PT. BRAVOINDO PERKASA JAYA', 1244, NULL, NULL, NULL, NULL, '195 btg', NULL, 'https://drive.google.com/file/d/1EqsWMvKX_bl4mshJIOalMkKyXRubTTce/view?usp=drivesdk'),
  (892, '57 R1', '2026-12-21', 'Isolasi Pipa Tembaga Armaflex Tebal 19 mm P.2M Dia. 3/8" x 19 mm x 2 M', 'PT. BRAVOINDO PERKASA JAYA', 1245, NULL, NULL, NULL, NULL, '210 btg', NULL, 'https://drive.google.com/file/d/1EqsWMvKX_bl4mshJIOalMkKyXRubTTce/view?usp=drivesdk'),
  (893, '57 R1', '2026-12-21', 'Isolasi Pipa Tembaga Armaflex Tebal 19 mm P.2M Dia. 1/4" x 19 mm x 2 M', 'PT. BRAVOINDO PERKASA JAYA', 1246, NULL, NULL, NULL, NULL, '105 btg', NULL, 'https://drive.google.com/file/d/1EqsWMvKX_bl4mshJIOalMkKyXRubTTce/view?usp=drivesdk'),
  (894, '57 R1', '2026-12-21', 'Armaflex 520 Adhesive @3.78 Liter', 'PT. BRAVOINDO PERKASA JAYA', 1247, NULL, NULL, NULL, NULL, '10 klg', NULL, 'https://drive.google.com/file/d/1EqsWMvKX_bl4mshJIOalMkKyXRubTTce/view?usp=drivesdk'),
  (895, '57 R1', '2026-12-21', 'Armaflex Tape Class 0 2" x 9.14 m', 'PT. BRAVOINDO PERKASA JAYA', 1248, NULL, NULL, NULL, NULL, '30 roll', NULL, 'https://drive.google.com/file/d/1EqsWMvKX_bl4mshJIOalMkKyXRubTTce/view?usp=drivesdk'),
  (896, '61', '2026-12-18', 'Shock Tembaga 1-5/8"', 'PT. PRIMA KARYA AGUNG', 1290, NULL, NULL, NULL, NULL, '30 bh (di SPB 38#R1 tertulis 1 3/4")', NULL, 'https://drive.google.com/file/d/1Yovc3vDobVMtwQTefPLen8DzVEdSDpX6/view?usp=drivesdk'),
  (897, '61', '2026-12-18', 'Shock Tembaga 1-1/2"', 'PT. PRIMA KARYA AGUNG', 1291, NULL, NULL, NULL, NULL, '20 bh', NULL, 'https://drive.google.com/file/d/1Yovc3vDobVMtwQTefPLen8DzVEdSDpX6/view?usp=drivesdk'),
  (898, '61', '2026-12-18', 'Shock Tembaga 1-1/4"', 'PT. PRIMA KARYA AGUNG', 1292, NULL, NULL, NULL, NULL, '30 bh', NULL, 'https://drive.google.com/file/d/1Yovc3vDobVMtwQTefPLen8DzVEdSDpX6/view?usp=drivesdk'),
  (899, '61', '2026-12-18', 'Shock Tembaga 1-1/8"', 'PT. PRIMA KARYA AGUNG', 1293, NULL, NULL, NULL, NULL, '70 bh', NULL, 'https://drive.google.com/file/d/1Yovc3vDobVMtwQTefPLen8DzVEdSDpX6/view?usp=drivesdk'),
  (900, '61', '2026-12-18', 'Shock Tembaga 1"', 'PT. PRIMA KARYA AGUNG', 1294, NULL, NULL, NULL, NULL, '10 bh', NULL, 'https://drive.google.com/file/d/1Yovc3vDobVMtwQTefPLen8DzVEdSDpX6/view?usp=drivesdk'),
  (901, '61', '2026-12-18', 'Shock Tembaga 7/8"', 'PT. PRIMA KARYA AGUNG', 1295, NULL, NULL, NULL, NULL, '25 bh', NULL, 'https://drive.google.com/file/d/1Yovc3vDobVMtwQTefPLen8DzVEdSDpX6/view?usp=drivesdk'),
  (902, '61', '2026-12-18', 'Elbow Tembaga 1-5/8"', 'PT. PRIMA KARYA AGUNG', NULL, NULL, NULL, NULL, NULL, '80 bh — id_spb belum ditemukan di SPB 39#R1', NULL, 'https://drive.google.com/file/d/1Yovc3vDobVMtwQTefPLen8DzVEdSDpX6/view?usp=drivesdk'),
  (903, '61', '2026-12-18', 'Elbow Tembaga 1-1/2"', 'PT. PRIMA KARYA AGUNG', 529, NULL, NULL, NULL, NULL, '160 bh', NULL, 'https://drive.google.com/file/d/1Yovc3vDobVMtwQTefPLen8DzVEdSDpX6/view?usp=drivesdk'),
  (904, '61', '2026-12-18', 'Elbow Tembaga 1-1/4"', 'PT. PRIMA KARYA AGUNG', 530, NULL, NULL, NULL, NULL, '100 bh', NULL, 'https://drive.google.com/file/d/1Yovc3vDobVMtwQTefPLen8DzVEdSDpX6/view?usp=drivesdk'),
  (905, '61', '2026-12-18', 'Elbow Tembaga 1-1/8"', 'PT. PRIMA KARYA AGUNG', 531, NULL, NULL, NULL, NULL, '80 bh', NULL, 'https://drive.google.com/file/d/1Yovc3vDobVMtwQTefPLen8DzVEdSDpX6/view?usp=drivesdk'),
  (906, '61', '2026-12-18', 'Elbow Tembaga 1"', 'PT. PRIMA KARYA AGUNG', NULL, NULL, NULL, NULL, NULL, '140 bh — id_spb belum ditemukan di SPB 39#R1', NULL, 'https://drive.google.com/file/d/1Yovc3vDobVMtwQTefPLen8DzVEdSDpX6/view?usp=drivesdk'),
  (907, '61', '2026-12-18', 'Elbow Tembaga 7/8"', 'PT. PRIMA KARYA AGUNG', 532, NULL, NULL, NULL, NULL, '100 bh', NULL, 'https://drive.google.com/file/d/1Yovc3vDobVMtwQTefPLen8DzVEdSDpX6/view?usp=drivesdk'),
  (908, '68', '2026-10-12', 'Ball Valve PVC 2" Onda', 'PT. SURYA ALAM MAJU PERKASA', 631, NULL, NULL, NULL, NULL, '15 bh — Type Polos (catatan: id_spb 631 juga tertaut ke PO 70 di DB)', NULL, 'https://drive.google.com/file/d/1NeZC4vxvYgB8yfQ43Mogpt2iq6vvalDG/view?usp=drivesdk'),
  (909, '68', '2026-10-12', 'Ball Valve PVC 2-1/2" Onda', 'PT. SURYA ALAM MAJU PERKASA', 632, NULL, NULL, NULL, NULL, '20 bh — Type Polos (catatan: id_spb 632 juga tertaut ke PO 70 di DB)', NULL, 'https://drive.google.com/file/d/1NeZC4vxvYgB8yfQ43Mogpt2iq6vvalDG/view?usp=drivesdk'),
  (910, '68', '2026-10-12', 'Ball Valve PVC 1" Onda', 'PT. SURYA ALAM MAJU PERKASA', 633, NULL, NULL, NULL, NULL, '5 bh — Type Polos (catatan: id_spb 633 juga tertaut ke PO 70 di DB)', NULL, 'https://drive.google.com/file/d/1NeZC4vxvYgB8yfQ43Mogpt2iq6vvalDG/view?usp=drivesdk'),
  (911, '68', '2026-10-12', 'Water Mur PVC 2" Onda', 'PT. SURYA ALAM MAJU PERKASA', 634, NULL, NULL, NULL, NULL, '10 bh (catatan: id_spb 634 juga tertaut ke PO 70 di DB)', NULL, 'https://drive.google.com/file/d/1NeZC4vxvYgB8yfQ43Mogpt2iq6vvalDG/view?usp=drivesdk'),
  (912, '68', '2026-10-12', 'Sock Drat Luar PVC AW 2" Rucika', 'PT. SURYA ALAM MAJU PERKASA', NULL, NULL, NULL, NULL, NULL, '20 bh — id_spb belum ditemukan di SPB 52', NULL, 'https://drive.google.com/file/d/1NeZC4vxvYgB8yfQ43Mogpt2iq6vvalDG/view?usp=drivesdk'),
  (913, '71', '2026-10-19', 'Kabel NYA 1,5mm Jembo Warna Hitam', 'PT. JEMBO CABLE COMPANY', 643, NULL, NULL, NULL, NULL, '9.800 mtr (SPB 54 id 643: 218 roll; juga ada di SPB 53 id 638: 40 roll)', NULL, 'https://drive.google.com/file/d/1wyVVEb-dB5eIMMmObh41KfqChPBTuFlq/view?usp=drivesdk'),
  (914, '71', '2026-10-19', 'Kabel NYA 1,5mm Jembo Warna Biru', 'PT. JEMBO CABLE COMPANY', 644, NULL, NULL, NULL, NULL, '8.800 mtr', NULL, 'https://drive.google.com/file/d/1wyVVEb-dB5eIMMmObh41KfqChPBTuFlq/view?usp=drivesdk'),
  (915, '71', '2026-10-19', 'Kabel NYA 1,5mm Jembo Warna Kuning', 'PT. JEMBO CABLE COMPANY', 645, NULL, NULL, NULL, NULL, '3.900 mtr (koreksi pena di PDF: Kuning)', NULL, 'https://drive.google.com/file/d/1wyVVEb-dB5eIMMmObh41KfqChPBTuFlq/view?usp=drivesdk'),
  (916, '71', '2026-10-19', 'Kabel NYA 1,5mm Jembo Warna Merah', 'PT. JEMBO CABLE COMPANY', 637, NULL, NULL, NULL, NULL, '1.000 mtr', NULL, 'https://drive.google.com/file/d/1wyVVEb-dB5eIMMmObh41KfqChPBTuFlq/view?usp=drivesdk'),
  (917, '71', '2026-10-19', 'FRC STP 16 AWG 2 Pair Jembo', 'PT. JEMBO CABLE COMPANY', 640, NULL, NULL, NULL, NULL, '650 mtr', NULL, 'https://drive.google.com/file/d/1wyVVEb-dB5eIMMmObh41KfqChPBTuFlq/view?usp=drivesdk'),
  (918, '71', '2026-10-19', 'NYMHY 2 x 2,5 mm Jembo', 'PT. JEMBO CABLE COMPANY', 641, NULL, NULL, NULL, NULL, '500 mtr', NULL, 'https://drive.google.com/file/d/1wyVVEb-dB5eIMMmObh41KfqChPBTuFlq/view?usp=drivesdk'),
  (919, '71', '2026-10-19', 'NYMHY 2 x 1,5 mm Jembo', 'PT. JEMBO CABLE COMPANY', 642, NULL, NULL, NULL, NULL, '1.020 mtr', NULL, 'https://drive.google.com/file/d/1wyVVEb-dB5eIMMmObh41KfqChPBTuFlq/view?usp=drivesdk'),
  (920, '103', '2026-12-14', 'Siku 40 x 40mm Banci @6mtr', 'PT. PUTRA BUANA MANDIRI', 1356, NULL, NULL, NULL, NULL, '40 btg', NULL, 'https://drive.google.com/file/d/1ZiisrcRU3gGz_eyvoaPcrOC4GiW7M9fX/view?usp=drivesdk'),
  (921, '103', '2026-12-14', 'Siku 30 x 30mm Banci @6mtr', 'PT. PUTRA BUANA MANDIRI', 1357, NULL, NULL, NULL, NULL, '60 btg', NULL, 'https://drive.google.com/file/d/1ZiisrcRU3gGz_eyvoaPcrOC4GiW7M9fX/view?usp=drivesdk');

-- ----------------------------------------------------------------------------
-- BAGIAN 2: SINKRONKAN SEQUENCE ID public.po
-- ----------------------------------------------------------------------------
SELECT setval(pg_get_serial_sequence('public.po', 'id'), COALESCE((SELECT MAX(id) FROM public.po), 1), true);

-- ----------------------------------------------------------------------------
-- BAGIAN 3: LINK public.spb.id_po -> id public.po BARU (42 baris aman)
-- Menggunakan guard AND id_po IS NULL agar tidak menimpa relasi yang sudah ada.
-- ----------------------------------------------------------------------------
UPDATE public.spb SET id_po = 873 WHERE id = 1225 AND id_po IS NULL; -- PO 54 | SPB 92#R1 | Pipa Tembaga Denji ASTM B280 @5.8M Dia. 1-5/8" (41,28 mm)
UPDATE public.spb SET id_po = 874 WHERE id = 1226 AND id_po IS NULL; -- PO 54 | SPB 92#R1 | Pipa Tembaga Denji ASTM B280 @5.8M Dia. 1-1/2" (38,10 mm)
UPDATE public.spb SET id_po = 875 WHERE id = 1227 AND id_po IS NULL; -- PO 54 | SPB 92#R1 | Pipa Tembaga Denji ASTM B280 @5.8M Dia. 1-1/4" (31,75 mm)
UPDATE public.spb SET id_po = 876 WHERE id = 1228 AND id_po IS NULL; -- PO 54 | SPB 92#R1 | Pipa Tembaga Denji ASTM B280 @5.8M Dia. 1-1/8" (28,58 mm)
UPDATE public.spb SET id_po = 877 WHERE id = 1229 AND id_po IS NULL; -- PO 54 | SPB 92#R1 | Pipa Tembaga Denji ASTM B280 @5.8M Dia. 1" (25,40 mm)
UPDATE public.spb SET id_po = 878 WHERE id = 1230 AND id_po IS NULL; -- PO 54 | SPB 92#R1 | Pipa Tembaga Denji ASTM B280 @5.8M Dia. 7/8" (22,23 mm)
UPDATE public.spb SET id_po = 879 WHERE id = 1231 AND id_po IS NULL; -- PO 54 | SPB 92#R1 | Pipa Tembaga Denji ASTM B280 @15M 3/4" (19,05 mm)
UPDATE public.spb SET id_po = 880 WHERE id = 1232 AND id_po IS NULL; -- PO 54 | SPB 92#R1 | Pipa Tembaga Denji ASTM B280 @15M 5/8" (15,88 mm)
UPDATE public.spb SET id_po = 881 WHERE id = 1233 AND id_po IS NULL; -- PO 54 | SPB 92#R1 | Pipa Tembaga Denji ASTM B280 @15M 1/2" (12,70 mm)
UPDATE public.spb SET id_po = 882 WHERE id = 1234 AND id_po IS NULL; -- PO 54 | SPB 92#R1 | Pipa Tembaga Denji ASTM B280 @15M 3/8" (9,53 mm)
UPDATE public.spb SET id_po = 883 WHERE id = 1235 AND id_po IS NULL; -- PO 54 | SPB 92#R1 | Pipa Tembaga Denji ASTM B280 @15M 1/4" (6,35 mm)
UPDATE public.spb SET id_po = 884 WHERE id = 1236 AND id_po IS NULL; -- PO 57 R1 | SPB 92#R1 | Isolasi Pipa Tembaga Armaflex Tebal 19 mm P.2M Dia. 1-5/8" x 19 mm x 2 M
UPDATE public.spb SET id_po = 885 WHERE id = 1238 AND id_po IS NULL; -- PO 57 R1 | SPB 92#R1 | Isolasi Pipa Tembaga Armaflex Tebal 19 mm P.2M Dia. 1-1/4" x 19 mm x 2 M
UPDATE public.spb SET id_po = 886 WHERE id = 1239 AND id_po IS NULL; -- PO 57 R1 | SPB 92#R1 | Isolasi Pipa Tembaga Armaflex Tebal 19 mm P.2M Dia. 1-1/8" x 19 mm x 2 M
UPDATE public.spb SET id_po = 887 WHERE id = 1240 AND id_po IS NULL; -- PO 57 R1 | SPB 92#R1 | Isolasi Pipa Tembaga Armaflex Tebal 19 mm P.2M Dia. 1" x 19 mm x 2 M
UPDATE public.spb SET id_po = 888 WHERE id = 1241 AND id_po IS NULL; -- PO 57 R1 | SPB 92#R1 | Isolasi Pipa Tembaga Armaflex Tebal 19 mm P.2M Dia. 7/8" x 19 mm x 2 M
UPDATE public.spb SET id_po = 889 WHERE id = 1242 AND id_po IS NULL; -- PO 57 R1 | SPB 92#R1 | Isolasi Pipa Tembaga Armaflex Tebal 19 mm P.2M Dia. 3/4" x 19 mm x 2 M
UPDATE public.spb SET id_po = 890 WHERE id = 1243 AND id_po IS NULL; -- PO 57 R1 | SPB 92#R1 | Isolasi Pipa Tembaga Armaflex Tebal 19 mm P.2M Dia. 5/8" x 19 mm x 2 M
UPDATE public.spb SET id_po = 891 WHERE id = 1244 AND id_po IS NULL; -- PO 57 R1 | SPB 92#R1 | Isolasi Pipa Tembaga Armaflex Tebal 19 mm P.2M Dia. 1/2" x 19 mm x 2 M
UPDATE public.spb SET id_po = 892 WHERE id = 1245 AND id_po IS NULL; -- PO 57 R1 | SPB 92#R1 | Isolasi Pipa Tembaga Armaflex Tebal 19 mm P.2M Dia. 3/8" x 19 mm x 2 M
UPDATE public.spb SET id_po = 893 WHERE id = 1246 AND id_po IS NULL; -- PO 57 R1 | SPB 92#R1 | Isolasi Pipa Tembaga Armaflex Tebal 19 mm P.2M Dia. 1/4" x 19 mm x 2 M
UPDATE public.spb SET id_po = 894 WHERE id = 1247 AND id_po IS NULL; -- PO 57 R1 | SPB 92#R1 | Armaflex 520 Adhesive @3.78 Liter
UPDATE public.spb SET id_po = 895 WHERE id = 1248 AND id_po IS NULL; -- PO 57 R1 | SPB 92#R1 | Armaflex Tape Class 0 2" x 9.14 m
UPDATE public.spb SET id_po = 896 WHERE id = 1290 AND id_po IS NULL; -- PO 61 | SPB 38#R1 | Shock Tembaga 1-5/8"
UPDATE public.spb SET id_po = 897 WHERE id = 1291 AND id_po IS NULL; -- PO 61 | SPB 38#R1 | Shock Tembaga 1-1/2"
UPDATE public.spb SET id_po = 898 WHERE id = 1292 AND id_po IS NULL; -- PO 61 | SPB 38#R1 | Shock Tembaga 1-1/4"
UPDATE public.spb SET id_po = 899 WHERE id = 1293 AND id_po IS NULL; -- PO 61 | SPB 38#R1 | Shock Tembaga 1-1/8"
UPDATE public.spb SET id_po = 900 WHERE id = 1294 AND id_po IS NULL; -- PO 61 | SPB 38#R1 | Shock Tembaga 1"
UPDATE public.spb SET id_po = 901 WHERE id = 1295 AND id_po IS NULL; -- PO 61 | SPB 38#R1 | Shock Tembaga 7/8"
UPDATE public.spb SET id_po = 903 WHERE id = 529 AND id_po IS NULL; -- PO 61 | SPB 39#R1 | Elbow Tembaga 1-1/2"
UPDATE public.spb SET id_po = 904 WHERE id = 530 AND id_po IS NULL; -- PO 61 | SPB 39#R1 | Elbow Tembaga 1-1/4"
UPDATE public.spb SET id_po = 905 WHERE id = 531 AND id_po IS NULL; -- PO 61 | SPB 39#R1 | Elbow Tembaga 1-1/8"
UPDATE public.spb SET id_po = 907 WHERE id = 532 AND id_po IS NULL; -- PO 61 | SPB 39#R1 | Elbow Tembaga 7/8"
UPDATE public.spb SET id_po = 913 WHERE id = 643 AND id_po IS NULL; -- PO 71 | SPB 54 | Kabel NYA 1,5mm Jembo Warna Hitam
UPDATE public.spb SET id_po = 914 WHERE id = 644 AND id_po IS NULL; -- PO 71 | SPB 54 | Kabel NYA 1,5mm Jembo Warna Biru
UPDATE public.spb SET id_po = 915 WHERE id = 645 AND id_po IS NULL; -- PO 71 | SPB 54 | Kabel NYA 1,5mm Jembo Warna Kuning
UPDATE public.spb SET id_po = 916 WHERE id = 637 AND id_po IS NULL; -- PO 71 | SPB 53 | Kabel NYA 1,5mm Jembo Warna Merah
UPDATE public.spb SET id_po = 917 WHERE id = 640 AND id_po IS NULL; -- PO 71 | SPB 53 | FRC STP 16 AWG 2 Pair Jembo
UPDATE public.spb SET id_po = 918 WHERE id = 641 AND id_po IS NULL; -- PO 71 | SPB 53 | NYMHY 2 x 2,5 mm Jembo
UPDATE public.spb SET id_po = 919 WHERE id = 642 AND id_po IS NULL; -- PO 71 | SPB 53 | NYMHY 2 x 1,5 mm Jembo
UPDATE public.spb SET id_po = 920 WHERE id = 1356 AND id_po IS NULL; -- PO 103 | SPB 100 | Siku 40 x 40mm Banci @6mtr
UPDATE public.spb SET id_po = 921 WHERE id = 1357 AND id_po IS NULL; -- PO 103 | SPB 100 | Siku 30 x 30mm Banci @6mtr

-- ----------------------------------------------------------------------------
-- BAGIAN 4 (OPSIONAL / DIKOMENTARI): PO 68 -> SPB 52 (id_spb 631-634)
-- PERINGATAN: id_spb 631-634 saat ini sudah tertaut ke PO 70 (id_po 447-450)
-- yang menyimpan data kedatangan SJ 4 (2026-10-30). Uncomment HANYA jika yakin
-- ingin memindahkan relasi SPB 52 tersebut ke PO 68 (id 908-911).
-- ----------------------------------------------------------------------------
-- UPDATE public.spb SET id_po = 908 WHERE id = 631; -- PO 68 | SPB 52 | Ball Valve PVC 2" Onda
-- UPDATE public.spb SET id_po = 909 WHERE id = 632; -- PO 68 | SPB 52 | Ball Valve PVC 2-1/2" Onda
-- UPDATE public.spb SET id_po = 910 WHERE id = 633; -- PO 68 | SPB 52 | Ball Valve PVC 1" Onda
-- UPDATE public.spb SET id_po = 911 WHERE id = 634; -- PO 68 | SPB 52 | Water Mur PVC 2" Onda

-- ----------------------------------------------------------------------------
-- BAGIAN 5 (OPSIONAL / DIKOMENTARI): ISI source_file SETELAH PDF DI-UPLOAD KE DRIVE
-- Ganti <LINK_GOOGLE_DRIVE_PO_XX> dengan URL asli masing-masing file PDF.
-- ----------------------------------------------------------------------------
-- UPDATE public.po SET source_file = '<LINK_GOOGLE_DRIVE_PO_54>' WHERE no_po = '54';
-- UPDATE public.po SET source_file = '<LINK_GOOGLE_DRIVE_PO_57_R1>' WHERE no_po = '57 R1';
-- UPDATE public.po SET source_file = '<LINK_GOOGLE_DRIVE_PO_61>' WHERE no_po = '61';
-- UPDATE public.po SET source_file = '<LINK_GOOGLE_DRIVE_PO_68>' WHERE no_po = '68';
-- UPDATE public.po SET source_file = '<LINK_GOOGLE_DRIVE_PO_71>' WHERE no_po = '71';
-- UPDATE public.po SET source_file = '<LINK_GOOGLE_DRIVE_PO_103>' WHERE no_po = '103';

COMMIT;
