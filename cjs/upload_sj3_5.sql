-- ============================================================================
-- UPLOAD DATA SURAT JALAN 3, 4, DAN 5 (tabel: barang, barang_masuk, surat_jalan)
-- Dibuat otomatis pada: 2026-12-24T04:32:42.421Z
-- Ringkasan:
--   1. UPDATE stok barang lama (kode sama) : 12 item
--   2. INSERT barang baru - Alat Bantu     : 37 item
--   3. INSERT barang baru - Material       : 249 item
--   4. INSERT riwayat barang_masuk         : 353 baris (id 203 s/d 555)
--   5. UPDATE surat_jalan.kode_barang      : 353 baris
-- CATATAN:
--   * Jika ingin melewati baris placeholder kosong AC Split (id 612, BARANG-001, nama '-'),
--     hapus baris id 612 di BAGIAN 3 serta baris surat_jalan id 339 di BAGIAN 5 & 6.
--   * Seluruh operasi dibungkus BEGIN ... COMMIT agar aman (rollback otomatis jika error).
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- BAGIAN 1: UPDATE STOK BARANG EXISTING (12 item)
-- Menambahkan jumlah dari SJ 3-5 ke stok yang sudah ada di public.barang
-- ----------------------------------------------------------------------------
UPDATE public.barang SET stok = COALESCE(stok, 0) + 20 WHERE id = 17 AND kode = 'KAWAT-LAS-002'; -- Kawat Las (LB 52) | stok lama: 0 -> baru: 20 (SJ 3)
UPDATE public.barang SET stok = COALESCE(stok, 0) + 30 WHERE id = 18 AND kode = 'MATA-GERINDA-001'; -- Mata Gerinda potong (4") | stok lama: 5 -> baru: 35 (SJ 3)
UPDATE public.barang SET stok = COALESCE(stok, 0) + 25 WHERE id = 19 AND kode = 'MATA-GERINDA-002'; -- Mata Gerinda potong (14") | stok lama: 25 -> baru: 50 (SJ 3)
UPDATE public.barang SET stok = COALESCE(stok, 0) + 30 WHERE id = 20 AND kode = 'BESI-UNP-001'; -- Besi UNP (100 mm) | stok lama: 60 -> baru: 90 (SJ 4)
UPDATE public.barang SET stok = COALESCE(stok, 0) + 90 WHERE id = 22 AND kode = 'BESI-UNP-003'; -- Besi UNP (50 mm) | stok lama: 0 -> baru: 90 (SJ 4, 5)
UPDATE public.barang SET stok = COALESCE(stok, 0) + 30 WHERE id = 23 AND kode = 'BESI-SIKU-001'; -- Besi Siku (50 x 50 mm) | stok lama: 110 -> baru: 140 (SJ 5)
UPDATE public.barang SET stok = COALESCE(stok, 0) + 60 WHERE id = 24 AND kode = 'BESI-SIKU-002'; -- Besi Siku (40 x 40 mm) | stok lama: 0 -> baru: 60 (SJ 5)
UPDATE public.barang SET stok = COALESCE(stok, 0) + 750 WHERE id = 39 AND kode = 'DYNABOLT-002'; -- Dynabolt (M10 x 50) | stok lama: 0 -> baru: 750 (SJ 4)
UPDATE public.barang SET stok = COALESCE(stok, 0) + 4 WHERE id = 103 AND kode = 'LEM-001'; -- LEM PVC (400 gr) | stok lama: 15 -> baru: 19 (SJ 3)
UPDATE public.barang SET stok = COALESCE(stok, 0) + 11 WHERE id = 236 AND kode = 'GATE-VALVE-001'; -- Gate valve (1") | stok lama: 0 -> baru: 11 (SJ 3, 4)
UPDATE public.barang SET stok = COALESCE(stok, 0) + 3 WHERE id = 237 AND kode = 'GATE-VALVE-002'; -- Gate valve (1/2") | stok lama: 0 -> baru: 3 (SJ 3)
UPDATE public.barang SET stok = COALESCE(stok, 0) + 1500 WHERE id = 257 AND kode = 'KABEL-ITC-001'; -- Kabel ITC (2 x 2 x 0.6m2) | stok lama: 0 -> baru: 1500 (SJ 3)

-- ----------------------------------------------------------------------------
-- BAGIAN 2: INSERT BARANG BARU - ALAT BANTU (37 item)
-- ----------------------------------------------------------------------------
INSERT INTO public.barang (id, kode, nama, ukuran, spesifikasi, satuan, stok, kategori, created_at) OVERRIDING SYSTEM VALUE VALUES
  (524, 'SELANG-AIR-002', 'Selang Air Serat', '5/8"', NULL, 'M''', 60, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (525, 'METERAN-ROLL-002', 'Meteran Roll', NULL, NULL, 'M''', 100, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (526, 'TANG-CRAMPING-001', 'Tang Cramping', 'Cat 5e', NULL, 'bh', 1, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (527, 'STANG-003', 'Stang Gergaji Besi', '12"', NULL, 'bh', 2, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (531, 'TRACK-PER-001', 'Track Per', '15M''', NULL, 'bh', 4, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (532, 'KACAMATA-SAFETY-001', 'Kacamata Safety Bening', NULL, NULL, 'bh', 10, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (533, 'TANG-CRAMPING-002', 'Tang Cramping', 'Cat6', NULL, 'bh', 1, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (534, 'TEST-PUMP-001', 'Test Pump Electric', NULL, NULL, 'unit', 1, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (575, 'SEPATU-SAFETY-004', 'Sepatu Safety', '41', NULL, 'psg', 3, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (576, 'SEPATU-SAFETY-005', 'Sepatu Safety', '42', NULL, 'psg', 1, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (577, 'SEPATU-SAFETY-006', 'Sepatu Safety', '43', NULL, 'psg', 2, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (578, 'SEPATU-BOOT-002', 'Sepatu Boot Hijau', '41', NULL, 'psg', 8, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (579, 'SEPATU-BOOT-003', 'Sepatu Boot Hijau', '43', NULL, 'psg', 10, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (587, 'ANALIZER-002', 'Analizer', 'VMG-2-R410-B', NULL, 'set', 1, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (588, 'CHARGING-VALVE-002', 'Charging Valve', 'R32 & R410', NULL, 'bh', 2, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (589, 'CUTTER-PIPA-002', 'Cutter Pipa Tembaga', 'VTC32', NULL, 'bh', 1, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (590, 'FLARING-PIPA-001', 'Flaring Pipa Tembaga', 'VFT-808 E', NULL, 'set', 1, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (591, 'MARGER-INSTALASI-001', 'Marger Instalasi', '3005A', NULL, 'set', 1, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (592, 'PENTIL-PIPA-002', 'Pentil Pipa Tembaga', '1/4"', NULL, 'bh', 100, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (593, 'KLEM-CINCIN-002', 'Klem Cincin', '1/2"', NULL, 'bh', 20, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (594, 'BENDING-002', 'Bending Pipa Conduit', '20mm', NULL, 'bh', 4, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (595, 'TANG-PRES-001', 'Tang Pres Skun Manual', '1.25mm sd 16mm', NULL, 'bh', 1, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (596, 'TANG-AMPERE-002', 'Tang Ampere', '2007', NULL, 'bh', 1, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (597, 'KUNCI-INGGRIS-004', 'Kunci Inggris', '8"', NULL, 'bh', 1, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (598, 'KUAS-CAT-003', 'Kuas Cat', '2"', NULL, 'bh', 20, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (599, 'FACE-SHIELD-002', 'Face Shield Transparan', NULL, NULL, 'bh', 2, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (600, 'SIKU-MAGNET-001', 'Siku Magnet', '3"', NULL, 'bh', 4, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (601, 'PER-BENDING-001', 'Per Bending', '1/4" sd 5/8"', NULL, 'set', 1, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (603, 'MESIN-VACUM-002', 'Mesin Vacum AC c/w Oli', 'VE1200N', NULL, 'unit', 1, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (605, 'TANG-PRES-002', 'Tang Pres Skun Hidrolik', '16mmsd 500mm', NULL, 'set', 1, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (613, 'KURSI-KANTOR-001', 'Kursi Kantor', NULL, NULL, 'bh', 10, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (654, 'GUNTING-PPR-001', 'Gunting PPR', '42mm', NULL, 'bh', 2, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (657, 'ELEMENT-PPR-001', 'Element PPR', '20 sd 63mm', NULL, 'set', 2, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (658, 'SENTER-LED-001', 'Senter Led', 'MT3-050', NULL, 'bh', 2, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (659, 'SENTER-KEPALA-001', 'Senter Kepala', NULL, NULL, 'bh', 2, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (660, 'LASER-LIGHT-001', 'Laser Light Pointer', '303 Hijau', NULL, 'bh', 2, 'Alat Bantu', '2026-12-24T02:29:38.175Z'),
  (661, 'REGULATOR-GAS-001', 'Regulator Gas Oxygen', NULL, NULL, 'bh', 1, 'Alat Bantu', '2026-12-24T02:29:38.175Z');

-- ----------------------------------------------------------------------------
-- BAGIAN 3: INSERT BARANG BARU - MATERIAL (249 item)
-- ----------------------------------------------------------------------------
INSERT INTO public.barang (id, kode, nama, ukuran, spesifikasi, satuan, stok, kategori, created_at) OVERRIDING SYSTEM VALUE VALUES
  (495, 'ELBOW-PVC-001', 'Elbow PVC Class AW', '2"', NULL, 'bh', 70, 'Material', '2026-12-24T02:29:38.175Z'),
  (496, 'ELBOW-PVC-002', 'Elbow PVC Class AW', '11/2"', NULL, 'bh', 74, 'Material', '2026-12-24T02:29:38.175Z'),
  (497, 'ELBOW-PVC-003', 'Elbow PVC Class AW', '1"', NULL, 'bh', 98, 'Material', '2026-12-24T02:29:38.175Z'),
  (498, 'ELBOW-PVC-004', 'Elbow PVC Class AW', '3/4"', NULL, 'bh', 142, 'Material', '2026-12-24T02:29:38.175Z'),
  (499, 'ELBOW-PVC-005', 'Elbow PVC Class AW 45', '2"', NULL, 'bh', 28, 'Material', '2026-12-24T02:29:38.175Z'),
  (500, 'ELBOW-PVC-006', 'Elbow PVC Class D', '4"', NULL, 'bh', 6, 'Material', '2026-12-24T02:29:38.175Z'),
  (501, 'ELBOW-PVC-007', 'Elbow PVC Class D45', '4"', NULL, 'bh', 8, 'Material', '2026-12-24T02:29:38.175Z'),
  (502, 'TEE-PVC-012', 'Tee PVC Class AW', '2"', NULL, 'bh', 16, 'Material', '2026-12-24T02:29:38.175Z'),
  (503, 'TEE-PVC-013', 'Tee PVC Class AW', '11/2"', NULL, 'bh', 32, 'Material', '2026-12-24T02:29:38.175Z'),
  (504, 'TEE-PVC-014', 'Tee PVC Class AW', '1"', NULL, 'bh', 47, 'Material', '2026-12-24T02:29:38.175Z'),
  (505, 'TEE-PVC-015', 'Tee PVC Class AW', '3/4"', NULL, 'bh', 34, 'Material', '2026-12-24T02:29:38.175Z'),
  (506, 'TY-PVC-001', 'TY PVC Class D', '4"', NULL, 'bh', 4, 'Material', '2026-12-24T02:29:38.175Z'),
  (507, 'TY-PVC-002', 'TY PVC Class D', '2"', NULL, 'bh', 8, 'Material', '2026-12-24T02:29:38.175Z'),
  (508, 'REDUSER-PVC-001', 'Reduser PVC Class AW', '2x1/1/2"', NULL, 'bh', 8, 'Material', '2026-12-24T02:29:38.175Z'),
  (509, 'REDUSER-PVC-002', 'Reduser PVC Class AW', '11/2"x1"', NULL, 'bh', 10, 'Material', '2026-12-24T02:29:38.175Z'),
  (510, 'REDUSER-PVC-003', 'Reduser PVC Class AW', '1"x3/4"', NULL, 'bh', 37, 'Material', '2026-12-24T02:29:38.175Z'),
  (511, 'SOCK-PVC-001', 'Sock PVC Class AW', '1"', NULL, 'bh', 65, 'Material', '2026-12-24T02:29:38.175Z'),
  (512, 'SOCK-PVC-002', 'Sock PVC Class AW', '3/4"', NULL, 'bh', 60, 'Material', '2026-12-24T02:29:38.175Z'),
  (513, 'COPPER-ROD-002', 'Copper Rod', '2M"xdrat 2sisi x5/8"', NULL, 'btg', 42, 'Material', '2026-12-24T02:29:38.175Z'),
  (514, 'SOCK-COPPER-001', 'Sock Copper Rod', '5/8"', NULL, 'pcs', 60, 'Material', '2026-12-24T02:29:38.175Z'),
  (515, 'KLEM-COPER-001', 'Klem Coper Rod', '5/8"', NULL, 'bh', 10, 'Material', '2026-12-24T02:29:38.175Z'),
  (516, 'KABEL-DATA-001', 'Kabel Data', 'UTP,CAT6,4Pair', NULL, 'roll', 20, 'Material', '2026-12-24T02:29:38.175Z'),
  (517, 'ISOLASI-PIPA-012', 'Isolasi Pipa PVC', '2 1/8"x13mm', NULL, 'btg', 32, 'Material', '2026-12-24T02:29:38.175Z'),
  (518, 'ISOLASI-PIPA-013', 'Isolasi Pipa PVC', '1 5/8"x13mm', NULL, 'btg', 32, 'Material', '2026-12-24T02:29:38.175Z'),
  (519, 'ISOLASI-PIPA-014', 'Isolasi Pipa PVC', '1 1/8"x13mm', NULL, 'btg', 128, 'Material', '2026-12-24T02:29:38.175Z'),
  (520, 'ISOLASI-PIPA-015', 'Isolasi Pipa PVC', '7/8"x13mm', NULL, 'btg', 84, 'Material', '2026-12-24T02:29:38.175Z'),
  (521, 'PRESSURE-GAUGE-002', 'Pressure Gauge', '1/2"x4"x25K', NULL, 'bh', 4, 'Material', '2026-12-24T02:29:38.175Z'),
  (522, 'KLEM-GANTUNG-003', 'Klem Gantung', NULL, NULL, 'bh', 180, 'Material', '2026-12-24T02:29:38.175Z'),
  (523, 'DYNASET-002', 'Dynaset', NULL, NULL, 'bh', 400, 'Material', '2026-12-24T02:29:38.175Z'),
  (528, 'CONNECTOR-001', 'Connector', 'RJ11', NULL, 'bh', 150, 'Material', '2026-12-24T02:29:38.175Z'),
  (529, 'CONNECTOR-002', 'Connector', 'RJ45', NULL, 'bh', 200, 'Material', '2026-12-24T02:29:38.175Z'),
  (530, 'CONNECTOR-003', 'Connector', 'RJ45e', NULL, 'bh', 800, 'Material', '2026-12-24T02:29:38.175Z'),
  (535, 'PIPA-BS-013', 'Pipa BS Medium Las', '2"', NULL, 'btg', 5, 'Material', '2026-12-24T02:29:38.175Z'),
  (536, 'PIPA-BS-014', 'Pipa BS Medium Las', '1 1/4"', NULL, 'btg', 7, 'Material', '2026-12-24T02:29:38.175Z'),
  (537, 'PIPA-BS-015', 'Pipa BS Medium Las', '1"', NULL, 'btg', 6, 'Material', '2026-12-24T02:29:38.175Z'),
  (538, 'ELBOW-MEDIUM-001', 'Elbow Medium Las', NULL, NULL, 'bh', 38, 'Material', '2026-12-24T02:29:38.175Z'),
  (539, 'PIPA-PVC-006', 'Pipa PVC Class AW Abu abu', '2 1/2"', NULL, 'btg', 55, 'Material', '2026-12-24T02:29:38.175Z'),
  (540, 'PIPA-PVC-007', 'Pipa PVC Class AW Abu abu', '2"', NULL, 'btg', 15, 'Material', '2026-12-24T02:29:38.175Z'),
  (541, 'PIPA-PVC-008', 'Pipa PVC Class AW Abu abu', '1 1/2"', NULL, 'btg', 22, 'Material', '2026-12-24T02:29:38.175Z'),
  (542, 'PIPA-PVC-009', 'Pipa PVC Class AW Abu abu', '1"', NULL, 'btg', 20, 'Material', '2026-12-24T02:29:38.175Z'),
  (543, 'PIPA-PVC-010', 'Pipa PVC Class AW Abu abu', '3/4"', NULL, 'btg', 15, 'Material', '2026-12-24T02:29:38.175Z'),
  (544, 'TY-PVC-003', 'TY PVC Class AW', '1 1/2"', NULL, 'bh', 4, 'Material', '2026-12-24T02:29:38.175Z'),
  (545, 'Y-PVC-001', 'Y PVC Clas AW', '4"', NULL, 'bh', 4, 'Material', '2026-12-24T02:29:38.175Z'),
  (546, 'Y-PVC-002', 'Y PVC Clas AW', '4"x3"', NULL, 'bh', 10, 'Material', '2026-12-24T02:29:38.175Z'),
  (547, 'Y-PVC-003', 'Y PVC Clas AW', '3"', NULL, 'bh', 10, 'Material', '2026-12-24T02:29:38.175Z'),
  (548, 'Y-PVC-004', 'Y PVC Clas AW', '2 1/2"', NULL, 'bh', 6, 'Material', '2026-12-24T02:29:38.175Z'),
  (549, 'Y-PVC-005', 'Y PVC Clas AW', '2"', NULL, 'bh', 15, 'Material', '2026-12-24T02:29:38.175Z'),
  (550, 'Y-PVC-006', 'Y PVC Class D', '1 1/2"', NULL, 'bh', 10, 'Material', '2026-12-24T02:29:38.175Z'),
  (551, 'REDUSER-PVC-004', 'Reduser PVC Class AW', '6"x4"', NULL, 'bh', 20, 'Material', '2026-12-24T02:29:38.175Z'),
  (552, 'REDUSER-PVC-005', 'Reduser PVC Class AW', '3"x2 1/2"', NULL, 'bh', 4, 'Material', '2026-12-24T02:29:38.175Z'),
  (553, 'REDUSER-PVC-006', 'Reduser PVC Class AW', '3"x2" 1/2"', NULL, 'bh', 6, 'Material', '2026-12-24T02:29:38.175Z'),
  (554, 'REDUSER-PVC-007', 'Reduser PVC Class AW', '2 1/2"x2"', NULL, 'bh', 10, 'Material', '2026-12-24T02:29:38.175Z'),
  (555, 'REDUSER-PVC-008', 'Reduser PVC Class AW', '2" 1 1/2"', NULL, 'bh', 10, 'Material', '2026-12-24T02:29:38.175Z'),
  (556, 'DOP-PVC-001', 'Dop PVC Class AW', '4"', NULL, 'bh', 10, 'Material', '2026-12-24T02:29:38.175Z'),
  (557, 'ELBOW-PVC-008', 'Elbow PVC Class AW', '4"', NULL, 'bh', 4, 'Material', '2026-12-24T02:29:38.175Z'),
  (558, 'ELBOW-PVC-009', 'Elbow PVC Class AW', '3"', NULL, 'bh', 9, 'Material', '2026-12-24T02:29:38.175Z'),
  (559, 'ELBOW-PVC-010', 'Elbow PVC Class AW', '2 1/2"', NULL, 'bh', 40, 'Material', '2026-12-24T02:29:38.175Z'),
  (560, 'ELBOW-PVC-011', 'Elbow PVC Class 45', '4"', NULL, 'bh', 4, 'Material', '2026-12-24T02:29:38.175Z'),
  (561, 'ELBOW-PVC-012', 'Elbow PVC Class 45', '3"', NULL, 'bh', 8, 'Material', '2026-12-24T02:29:38.175Z'),
  (562, 'ELBOW-PVC-013', 'Elbow PVC Class 45', '2 1/2"', NULL, 'bh', 4, 'Material', '2026-12-24T02:29:38.175Z'),
  (563, 'ELBOW-PVC-014', 'Elbow PVC Class 45', '2"', NULL, 'bh', 10, 'Material', '2026-12-24T02:29:38.175Z'),
  (564, 'ELBOW-PVC-015', 'Elbow PVC Class 45', '1 1/2"', NULL, 'bh', 10, 'Material', '2026-12-24T02:29:38.175Z'),
  (565, 'TY-PVC-004', 'TY PVC Class AW', '4"', NULL, 'bh', 2, 'Material', '2026-12-24T02:29:38.175Z'),
  (566, 'TY-PVC-005', 'TY PVC Class AW', '4"x3"', NULL, 'bh', 1, 'Material', '2026-12-24T02:29:38.175Z'),
  (567, 'TY-PVC-006', 'TY PVC Class AW', '3"', NULL, 'bh', 4, 'Material', '2026-12-24T02:29:38.175Z'),
  (568, 'TY-PVC-007', 'TY PVC Class AW', '3"x2"', NULL, 'bh', 4, 'Material', '2026-12-24T02:29:38.175Z'),
  (569, 'TY-PVC-008', 'TY PVC Class AW', '2"', NULL, 'bh', 2, 'Material', '2026-12-24T02:29:38.175Z'),
  (570, 'TEE-PVC-016', 'Tee PVC Class AW', '4x2"', NULL, 'bh', 5, 'Material', '2026-12-24T02:29:38.175Z'),
  (571, 'TEE-PVC-017', 'Tee PVC Class AW', '4"x2 1/2"', NULL, 'bh', 5, 'Material', '2026-12-24T02:29:38.175Z'),
  (572, 'TEE-PVC-018', 'Tee PVC Class AW', '4"x3"', NULL, 'bh', 5, 'Material', '2026-12-24T02:29:38.175Z'),
  (573, 'TEE-PVC-019', 'Tee PVC Class AW', '2" x 1 1/2"', NULL, 'bh', 3, 'Material', '2026-12-24T02:29:38.175Z'),
  (574, 'REDUSER-PVC-009', 'Reduser PVC Class AW', '2"x 1 1/2"', NULL, 'bh', 5, 'Material', '2026-12-24T02:29:38.175Z'),
  (580, 'DOUBLE-NAPPLE-001', 'Double Napple BS Drat Medium', '1/2"', NULL, 'bh', 5, 'Material', '2026-12-24T02:29:38.175Z'),
  (581, 'DOUBLE-NAPPLE-002', 'Double Napple BS Drat Medium', '1"', NULL, 'bh', 5, 'Material', '2026-12-24T02:29:38.175Z'),
  (582, 'BHUSING-BS-001', 'Bhusing BS Drat Medium', '1"x1/2"', NULL, 'bh', 4, 'Material', '2026-12-24T02:29:38.175Z'),
  (583, 'TEE-BS-014', 'Tee BS Drat Medium', '1"', NULL, 'bh', 55, 'Material', '2026-12-24T02:29:38.175Z'),
  (584, 'ELBOW-BS-001', 'Elbow BS Drat Medium', '1"', NULL, 'bh', 174, 'Material', '2026-12-24T02:29:38.175Z'),
  (585, 'PLUG-BS-001', 'Plug BS Drat Medium', '1"', NULL, 'bh', 10, 'Material', '2026-12-24T02:29:38.175Z'),
  (586, 'PLUG-BS-002', 'Plug BS Drat Medium', '1/2"', NULL, 'bh', 10, 'Material', '2026-12-24T02:29:38.175Z'),
  (602, 'WRAPPING-PIPA-001', 'Wrapping Pipa Besi', '150mmx10M''', NULL, 'roll', 75, 'Material', '2026-12-24T02:29:38.175Z'),
  (604, 'KAWAT-LAS-008', 'Kawat Las Perak', NULL, NULL, 'btg', 100, 'Material', '2026-12-24T02:29:38.175Z'),
  (606, 'AUTOMATIC-002', 'Automatic Air Vent', '1"', NULL, 'bh', 2, 'Material', '2026-12-24T02:29:38.175Z'),
  (607, 'SWING-CHECK-001', 'Swing Check Valve', '2"', NULL, 'bh', 10, 'Material', '2026-12-24T02:29:38.175Z'),
  (608, 'AC-SPLIT-001', 'AC Split', '1PK', NULL, 'set', 2, 'Material', '2026-12-24T02:29:38.175Z'),
  (609, 'INDOOR-001', '- Indoor', '1PK', NULL, 'unit', 2, 'Material', '2026-12-24T02:29:38.175Z'),
  (610, 'OUTDOOR-001', '- Outdoor', '1PK', NULL, 'unit', 2, 'Material', '2026-12-24T02:29:38.175Z'),
  (611, 'PIPA-TEMBAGA-001', '- Pipa Tembaga', '3/8x3M"', NULL, 'roll', 2, 'Material', '2026-12-24T02:29:38.175Z'),
  (612, 'BARANG-001', '-', '1PK', NULL, 'roll', 2, 'Material', '2026-12-24T02:29:38.175Z'),
  (614, 'SOCK-DRAT-001', 'Sock Drat Luar PVC', '2"', NULL, 'bh', 20, 'Material', '2026-12-24T02:29:38.175Z'),
  (615, 'BALL-VALVE-004', 'Ball Valve PVC', '2 1/2"', NULL, 'bh', 20, 'Material', '2026-12-24T02:29:38.175Z'),
  (616, 'BALL-VALVE-005', 'Ball Valve PVC', '1"', NULL, 'bh', 5, 'Material', '2026-12-24T02:29:38.175Z'),
  (617, 'BALL-VALVE-006', 'Ball Valve PVC', '2"', NULL, 'bh', 15, 'Material', '2026-12-24T02:29:38.175Z'),
  (618, 'WATER-MUR-003', 'Water Mur PVC', '2"', NULL, 'bh', 8, 'Material', '2026-12-24T02:29:38.175Z'),
  (619, 'PIPA-PPR-001', 'Pipa PPR PN 20', '1 1/2"', NULL, 'btg', 200, 'Material', '2026-12-24T02:29:38.175Z'),
  (620, 'PIPA-PPR-002', 'Pipa PPR PN 20', '1"', NULL, 'btg', 80, 'Material', '2026-12-24T02:29:38.175Z'),
  (621, 'TEE-PPR-001', 'Tee PPR PN 25', '1 1/2"', NULL, 'bh', 20, 'Material', '2026-12-24T02:29:38.175Z'),
  (622, 'SOCK-PPR-001', 'Sock PPR PN 25', '1 1/2"', NULL, 'bh', 30, 'Material', '2026-12-24T02:29:38.175Z'),
  (623, 'SOCK-PPR-002', 'Sock PPR PN 25', '1"', NULL, 'bh', 15, 'Material', '2026-12-24T02:29:38.175Z'),
  (624, 'ELBOW-PPR-001', 'Elbow PPR PN 25', '1 1/2"', NULL, 'bh', 40, 'Material', '2026-12-24T02:29:38.175Z'),
  (625, 'ELBOW-PPR-002', 'Elbow PPR PN 25', '1"', NULL, 'bh', 30, 'Material', '2026-12-24T02:29:38.175Z'),
  (626, 'SOCK-DRAT-002', 'Sock Drat Luar PPR', '1 1/2"', NULL, 'bh', 30, 'Material', '2026-12-24T02:29:38.175Z'),
  (627, 'SOCK-DRAT-003', 'Sock Drat Luar PPR', '1"', NULL, 'bh', 10, 'Material', '2026-12-24T02:29:38.175Z'),
  (628, 'SOCK-DRAT-004', 'Sock Drat Dalam PPR', '1 1/2"', NULL, 'bh', 30, 'Material', '2026-12-24T02:29:38.175Z'),
  (629, 'SOCK-DRAT-005', 'Sock Drat Dalam PPR', '1"', NULL, 'bh', 10, 'Material', '2026-12-24T02:29:38.175Z'),
  (630, 'SOCK-DRAT-006', 'Sock Drat Luar PVC', '1"', NULL, 'bh', 10, 'Material', '2026-12-24T02:29:38.175Z'),
  (631, 'SOCK-DRAT-007', 'Sock Drat Luar PVC', '1 1/2"', NULL, 'bh', 35, 'Material', '2026-12-24T02:29:38.175Z'),
  (632, 'SOCK-DRAT-008', 'Sock Drat Dalam PVC', '1"', NULL, 'bh', 10, 'Material', '2026-12-24T02:29:38.175Z'),
  (633, 'SOCK-DRAT-009', 'Sock Drat Dalam PVC', '1 1/2"', NULL, 'bh', 39, 'Material', '2026-12-24T02:29:38.175Z'),
  (634, 'BESI-UNP-004', 'Besi UNP', '150mm', NULL, 'btg', 6, 'Material', '2026-12-24T02:29:38.175Z'),
  (635, 'BESI-SIKU-003', 'Besi Siku Full', '50mm', NULL, 'btg', 45, 'Material', '2026-12-24T02:29:38.175Z'),
  (636, 'BESI-SIKU-004', 'Besi Siku Non Full', '40mm', NULL, 'btg', 75, 'Material', '2026-12-24T02:29:38.175Z'),
  (637, 'BESI-SIKU-005', 'Besi Siku Non Full', '30mm', NULL, 'btg', 80, 'Material', '2026-12-24T02:29:38.175Z'),
  (638, 'KLEM-GANTUNG-004', 'Klem Gantung Komplit', '4"', NULL, 'set', 150, 'Material', '2026-12-24T02:29:38.175Z'),
  (639, 'KLEM-GANTUNG-005', 'Klem Gantung Komplit', '3"', NULL, 'set', 100, 'Material', '2026-12-24T02:29:38.175Z'),
  (640, 'KLEM-GANTUNG-006', 'Klem Gantung Komplit', '2 1/2"', NULL, 'set', 250, 'Material', '2026-12-24T02:29:38.175Z'),
  (641, 'KLEM-GANTUNG-007', 'Klem Gantung Komplit', '2"', NULL, 'set', 316, 'Material', '2026-12-24T02:29:38.175Z'),
  (642, 'KLEM-GANTUNG-008', 'Klem Gantung Komplit', '1 1/2"', NULL, 'set', 626, 'Material', '2026-12-24T02:29:38.175Z'),
  (643, 'KLEM-GANTUNG-009', 'Klem Gantung Komplit', '1 1/4"', NULL, 'set', 889, 'Material', '2026-12-24T02:29:38.175Z'),
  (644, 'KLEM-GANTUNG-010', 'Klem Gantung Komplit', '1"', NULL, 'set', 1462, 'Material', '2026-12-24T02:29:38.175Z'),
  (645, 'DYNASET-003', 'Dynaset', 'M10', NULL, 'bh', 600, 'Material', '2026-12-24T02:29:38.175Z'),
  (646, 'DYNABOLT-003', 'Dynabolt', 'M12 x 50mm', NULL, 'bh', 500, 'Material', '2026-12-24T02:29:38.175Z'),
  (647, 'DYNABOLT-004', 'Dynabolt', 'M12 x 70mm', NULL, 'bh', 550, 'Material', '2026-12-24T02:29:38.175Z'),
  (648, 'DYNASET-004', 'Dynaset', 'M12', NULL, 'bh', 3383, 'Material', '2026-12-24T02:29:38.175Z'),
  (649, 'AIR-VENT-001', 'Air Vent BR', '1/2"', NULL, 'bh', 4, 'Material', '2026-12-24T02:29:38.175Z'),
  (650, 'CAT-ZINROMATE-001', 'Cat Zinromate', '20kg', NULL, 'pail', 5, 'Material', '2026-12-24T02:29:38.175Z'),
  (651, 'CAT-WARNA-001', 'Cat Warna Merah', '20kg', NULL, 'pail', 8, 'Material', '2026-12-24T02:29:38.175Z'),
  (652, 'THINNER-003', 'Thinner', '20 ltr', NULL, 'jrgn', 3, 'Material', '2026-12-24T02:29:38.175Z'),
  (653, 'KARET-002', 'Karet Packing', '4mm', NULL, 'mtr', 9, 'Material', '2026-12-24T02:29:38.175Z'),
  (655, 'MUR-BAUT-001', 'Mur Baut c/w ring per & ring plat', '16mm x 3"', NULL, 'bh', 500, 'Material', '2026-12-24T02:29:38.175Z'),
  (656, 'MUR-BAUT-002', 'Mur Baut c/w ring per & ring plat', 'M20 x 3"', NULL, 'set', 500, 'Material', '2026-12-24T02:29:38.175Z'),
  (662, 'TEDUS-CAB-001', 'Tedus Cab 4', '20mm', NULL, 'bh', 600, 'Material', '2026-12-24T02:29:38.175Z'),
  (663, 'SOCK-CONDUIT-001', 'Sock Conduit', '20mm', NULL, 'bh', 3000, 'Material', '2026-12-24T02:29:38.175Z'),
  (664, 'TEE-BS-015', 'Tee BS Las SCH 40', '2 1/2" x 1 1/2"', NULL, 'bh', 22, 'Material', '2026-12-24T02:29:38.175Z'),
  (665, 'TEE-BS-016', 'Tee BS Las SCH 40', '2 1/2" x 1 1/4"', NULL, 'bh', 22, 'Material', '2026-12-24T02:29:38.175Z'),
  (666, 'TEE-BS-017', 'Tee BS Las SCH 40', '2 1/2" x 1"', NULL, 'bh', 30, 'Material', '2026-12-24T02:29:38.175Z'),
  (667, 'REDUSER-BS-005', 'Reduser BS SCH 40', '6" x 4"', NULL, 'bh', 10, 'Material', '2026-12-24T02:29:38.175Z'),
  (668, 'REDUSER-BS-006', 'Reduser BS SCH 40', '6" x 2"', NULL, 'bh', 6, 'Material', '2026-12-24T02:29:38.175Z'),
  (669, 'REDUSER-BS-007', 'Reduser BS SCH 40', '4" x 3"', NULL, 'bh', 8, 'Material', '2026-12-24T02:29:38.175Z'),
  (670, 'REDUSER-BS-008', 'Reduser BS SCH 40', '4" x 2 1/2"', NULL, 'bh', 14, 'Material', '2026-12-24T02:29:38.175Z'),
  (671, 'REDUSER-BS-009', 'Reduser BS SCH 40', '2 1/2" x 2"', NULL, 'bh', 30, 'Material', '2026-12-24T02:29:38.175Z'),
  (672, 'REDUSER-BS-010', 'Reduser BS SCH 40', '2 1/2" x 1 1/2"', NULL, 'bh', 20, 'Material', '2026-12-24T02:29:38.175Z'),
  (673, 'REDUSER-BS-011', 'Reduser BS SCH 40', '6" x 2 1/2"', NULL, 'bh', 5, 'Material', '2026-12-24T02:29:38.175Z'),
  (674, 'ELBOW-BS-002', 'Elbow BS SCH 40', '6"', NULL, 'bh', 15, 'Material', '2026-12-24T02:29:38.175Z'),
  (675, 'ELBOW-BS-003', 'Elbow BS SCH 40', '4"', NULL, 'bh', 20, 'Material', '2026-12-24T02:29:38.175Z'),
  (676, 'ELBOW-BS-004', 'Elbow BS SCH 40', '3"', NULL, 'bh', 22, 'Material', '2026-12-24T02:29:38.175Z'),
  (677, 'ELBOW-BS-005', 'Elbow BS SCH 40', '2 1/2"', NULL, 'bh', 38, 'Material', '2026-12-24T02:29:38.175Z'),
  (678, 'TEE-BS-018', 'Tee BS Las SCH 40', '6"', NULL, 'bh', 21, 'Material', '2026-12-24T02:29:38.175Z'),
  (679, 'TEE-BS-019', 'Tee BS Las SCH 40', '6" x 4"', NULL, 'bh', 17, 'Material', '2026-12-24T02:29:38.175Z'),
  (680, 'TEE-BS-020', 'Tee BS Las SCH 40', '6" x 3"', NULL, 'bh', 6, 'Material', '2026-12-24T02:29:38.175Z'),
  (681, 'TEE-BS-021', 'Tee BS Las SCH 40', '4"', NULL, 'bh', 25, 'Material', '2026-12-24T02:29:38.175Z'),
  (682, 'TEE-BS-022', 'Tee BS Las SCH 40', '4" x 3"', NULL, 'bh', 5, 'Material', '2026-12-24T02:29:38.175Z'),
  (683, 'TEE-BS-023', 'Tee BS Las SCH 40', '4" x 2 1/2"', NULL, 'bh', 24, 'Material', '2026-12-24T02:29:38.175Z'),
  (684, 'TEE-BS-024', 'Tee BS Las SCH 40', '3"', NULL, 'bh', 5, 'Material', '2026-12-24T02:29:38.175Z'),
  (685, 'TEE-BS-025', 'Tee BS Las SCH 40', '3" x 2 1/2"', NULL, 'bh', 5, 'Material', '2026-12-24T02:29:38.175Z'),
  (686, 'TEE-BS-026', 'Tee BS Las SCH 40', '2 1/2"', NULL, 'bh', 11, 'Material', '2026-12-24T02:29:38.175Z'),
  (687, 'TEE-BS-027', 'Tee BS Las SCH 40', '2 1/2" x 2"', NULL, 'bh', 14, 'Material', '2026-12-24T02:29:38.175Z'),
  (688, 'ELBOW-BS-006', 'Elbow BS Drat Medium', '2"', NULL, 'bh', 25, 'Material', '2026-12-24T02:29:38.175Z'),
  (689, 'ELBOW-BS-007', 'Elbow BS Drat Medium', '1 1/2"', NULL, 'bh', 30, 'Material', '2026-12-24T02:29:38.175Z'),
  (690, 'ELBOW-BS-008', 'Elbow BS Drat Medium', '1 1/4"', NULL, 'bh', 35, 'Material', '2026-12-24T02:29:38.175Z'),
  (691, 'TEE-BS-028', 'Tee BS Drat Medium', '2"', NULL, 'bh', 20, 'Material', '2026-12-24T02:29:38.175Z'),
  (692, 'TEE-BS-029', 'Tee BS Drat Medium', '2" x 1 1/2"', NULL, 'bh', 25, 'Material', '2026-12-24T02:29:38.175Z'),
  (693, 'TEE-BS-030', 'Tee BS Drat Medium', '2" x 1 1/4"', NULL, 'bh', 20, 'Material', '2026-12-24T02:29:38.175Z'),
  (694, 'TEE-BS-031', 'Tee BS Drat Medium', '2" x 1"', NULL, 'bh', 15, 'Material', '2026-12-24T02:29:38.175Z'),
  (695, 'TEE-BS-032', 'Tee BS Drat Medium', '1 1/2"', NULL, 'bh', 10, 'Material', '2026-12-24T02:29:38.175Z'),
  (696, 'TEE-BS-033', 'Tee BS Drat Medium', '1 1/2" x 1"', NULL, 'bh', 20, 'Material', '2026-12-24T02:29:38.175Z'),
  (697, 'TEE-BS-034', 'Tee BS Drat Medium', '1 1/2" x 1 1/4"', NULL, 'bh', 4, 'Material', '2026-12-24T02:29:38.175Z'),
  (698, 'TEE-BS-035', 'Tee BS Drat Medium', '1 1/4" x 1"', NULL, 'bh', 20, 'Material', '2026-12-24T02:29:38.175Z'),
  (699, 'TEE-BS-036', 'Tee BS Drat Medium', '1 1/4"', NULL, 'bh', 30, 'Material', '2026-12-24T02:29:38.175Z'),
  (700, 'REDUSER-BS-012', 'Reduser BS Drat Medium', '2" x 1 1/2"', NULL, 'bh', 10, 'Material', '2026-12-24T02:29:38.175Z'),
  (701, 'REDUSER-BS-013', 'Reduser BS Drat Medium', '2" x 1 1/4"', NULL, 'bh', 18, 'Material', '2026-12-24T02:29:38.175Z'),
  (702, 'REDUSER-BS-014', 'Reduser BS Drat Medium', '2" x 1"', NULL, 'bh', 10, 'Material', '2026-12-24T02:29:38.175Z'),
  (703, 'REDUSER-BS-015', 'Reduser BS Drat Medium', '1 1/2" x 1 1/4"', NULL, 'bh', 29, 'Material', '2026-12-24T02:29:38.175Z'),
  (704, 'REDUSER-BS-016', 'Reduser BS Drat Medium', '1 1/2" x 1"', NULL, 'bh', 15, 'Material', '2026-12-24T02:29:38.175Z'),
  (705, 'REDUSER-BS-017', 'Reduser BS Drat Medium', '1 1/4" x 1"', NULL, 'bh', 55, 'Material', '2026-12-24T02:29:38.175Z'),
  (706, 'REDUSER-BS-018', 'Reduser BS Drat Medium', '1" x 3/4"', NULL, 'bh', 146, 'Material', '2026-12-24T02:29:38.175Z'),
  (707, 'BHUSING-BS-002', 'Bhusing BS Drat Medium', '1" x 3/4"', NULL, 'bh', 146, 'Material', '2026-12-24T02:29:38.175Z'),
  (708, 'DOP-BS-001', 'Dop BS Drat Medium', '2"', NULL, 'bh', 8, 'Material', '2026-12-24T02:29:38.175Z'),
  (709, 'DOP-BS-002', 'Dop BS Drat Medium', '1 1/2"', NULL, 'bh', 8, 'Material', '2026-12-24T02:29:38.175Z'),
  (710, 'WATER-MUR-004', 'Water Mur BS Medium Drat', '1"', NULL, 'bh', 10, 'Material', '2026-12-24T02:29:38.175Z'),
  (711, 'DOBEL-NAPPLE-001', 'Dobel Napple BS Drat Medium', '1"', NULL, 'bh', 30, 'Material', '2026-12-24T02:29:38.175Z'),
  (712, 'ELBOW-BS-009', 'Elbow BS Las SCH 40', '6"', NULL, 'bh', 44, 'Material', '2026-12-24T02:29:38.175Z'),
  (713, 'ELBOW-BS-010', 'Elbow BS Las SCH 40', '4"', NULL, 'bh', 49, 'Material', '2026-12-24T02:29:38.175Z'),
  (714, 'ELBOW-BS-011', 'Elbow BS Las SCH 40', '2 1/2"', NULL, 'bh', 37, 'Material', '2026-12-24T02:29:38.175Z'),
  (715, 'TEE-BS-037', 'Tee BS Las SCH 40', '6" x 2 1/2"', NULL, 'bh', 7, 'Material', '2026-12-24T02:29:38.175Z'),
  (716, 'TEE-BS-038', 'Tee BS Las Medium', '2 1/2" x 1 1/2"', NULL, 'bh', 12, 'Material', '2026-12-24T02:29:38.175Z'),
  (717, 'TEE-BS-039', 'Tee BS Las Medium', '2 1/2" x 1 1/4"', NULL, 'bh', 22, 'Material', '2026-12-24T02:29:38.175Z'),
  (718, 'TEE-BS-040', 'Tee BS Las Medium', '2 1/2" x 1"', NULL, 'bh', 29, 'Material', '2026-12-24T02:29:38.175Z'),
  (719, 'REDUSER-BS-019', 'Reduser BS Las SC40', '6" x 4"', NULL, 'bh', 11, 'Material', '2026-12-24T02:29:38.175Z'),
  (720, 'REDUSER-BS-020', 'Reduser BS Las SC40', '4" x 2 1/2"', NULL, 'bh', 16, 'Material', '2026-12-24T02:29:38.175Z'),
  (721, 'REDUSER-BS-021', 'Reduser BS Las SC40', '2 1/2" x 1 1/2"', NULL, 'bh', 10, 'Material', '2026-12-24T02:29:38.175Z'),
  (722, 'SKUN-KABEL-001', 'Skun Kabel Allmunium DL', '300mm', NULL, 'bh', 76, 'Material', '2026-12-24T02:29:38.175Z'),
  (723, 'SKUN-KABEL-002', 'Skun Kabel Allmunium DL', '185mm', NULL, 'bh', 12, 'Material', '2026-12-24T02:29:38.175Z'),
  (724, 'SKUN-KABEL-003', 'Skun Kabel Allmunium DL', '150mm', NULL, 'bh', 36, 'Material', '2026-12-24T02:29:38.175Z'),
  (725, 'SKUN-KABEL-004', 'Skun Kabel Allmunium DL', '120mm', NULL, 'bh', 28, 'Material', '2026-12-24T02:29:38.175Z'),
  (726, 'SKUN-KABEL-005', 'Skun Kabel Allmunium DL', '70mm', NULL, 'bh', 14, 'Material', '2026-12-24T02:29:38.175Z'),
  (727, 'SKUN-KABEL-006', 'Skun Kabel Allmunium DL', '95mm', NULL, 'bh', 6, 'Material', '2026-12-24T02:29:38.175Z'),
  (728, 'SKUN-TEMBAGA-001', 'Skun Tembaga SC', '50mm', NULL, 'bh', 12, 'Material', '2026-12-24T02:29:38.175Z'),
  (729, 'SKUN-TEMBAGA-002', 'Skun Tembaga SC', '25mm', NULL, 'bh', 38, 'Material', '2026-12-24T02:29:38.175Z'),
  (730, 'SKUN-TEMBAGA-003', 'Skun Tembaga SC', '16mm', NULL, 'bh', 50, 'Material', '2026-12-24T02:29:38.175Z'),
  (731, 'SKUN-TEMBAGA-004', 'Skun Tembaga SC', '10mm', NULL, 'bh', 102, 'Material', '2026-12-24T02:29:38.175Z'),
  (732, 'SKUN-TEMBAGA-005', 'Skun Tembaga SC', '6mm', NULL, 'bh', 60, 'Material', '2026-12-24T02:29:38.175Z'),
  (733, 'VINIL-SKUN-001', 'Vinil Skun Warna Merah', '300mm', NULL, 'bh', 20, 'Material', '2026-12-24T02:29:38.175Z'),
  (734, 'VINIL-SKUN-002', 'Vinil Skun Warna Hitam', '300mm', NULL, 'bh', 20, 'Material', '2026-12-24T02:29:38.175Z'),
  (735, 'VINIL-SKUN-003', 'Vinil Skun Warna Kuning', '300mm', NULL, 'bh', 20, 'Material', '2026-12-24T02:29:38.175Z'),
  (736, 'VINIL-SKUN-004', 'Vinil Skun Warna Biru', '300mm', NULL, 'bh', 20, 'Material', '2026-12-24T02:29:38.175Z'),
  (737, 'VINIL-SKUN-005', 'Vinil Skun Warna Merah', '185mm', NULL, 'bh', 5, 'Material', '2026-12-24T02:29:38.175Z'),
  (738, 'VINIL-SKUN-006', 'Vinil Skun Warna Hitam', '185mm', NULL, 'bh', 5, 'Material', '2026-12-24T02:29:38.175Z'),
  (739, 'VINIL-SKUN-007', 'Vinil Skun Warna Kuning', '185mm', NULL, 'bh', 5, 'Material', '2026-12-24T02:29:38.175Z'),
  (740, 'VINIL-SKUN-008', 'Vinil Skun Warna Biru', '185mm', NULL, 'bh', 5, 'Material', '2026-12-24T02:29:38.175Z'),
  (741, 'VINIL-SKUN-009', 'Vinil Skun Warna Merah', '150mm', NULL, 'bh', 10, 'Material', '2026-12-24T02:29:38.175Z'),
  (742, 'VINIL-SKUN-010', 'Vinil Skun Warna Hitam', '150mm', NULL, 'bh', 10, 'Material', '2026-12-24T02:29:38.175Z'),
  (743, 'VINIL-SKUN-011', 'Vinil Skun Warna Kuning', '150mm', NULL, 'bh', 10, 'Material', '2026-12-24T02:29:38.175Z'),
  (744, 'VINIL-SKUN-012', 'Vinil Skun Warna Biru', '150mm', NULL, 'bh', 10, 'Material', '2026-12-24T02:29:38.175Z'),
  (745, 'VINIL-SKUN-013', 'Vinil Skun Warna Merah', '120mm', NULL, 'bh', 8, 'Material', '2026-12-24T02:29:38.175Z'),
  (746, 'VINIL-SKUN-014', 'Vinil Skun Warna Hitam', '120mm', NULL, 'bh', 8, 'Material', '2026-12-24T02:29:38.175Z'),
  (747, 'VINIL-SKUN-015', 'Vinil Skun Warna Kuning', '120mm', NULL, 'bh', 8, 'Material', '2026-12-24T02:29:38.175Z'),
  (748, 'VINIL-SKUN-016', 'Vinil Skun Warna Biru', '120mm', NULL, 'bh', 8, 'Material', '2026-12-24T02:29:38.175Z'),
  (749, 'SKUN-WARNA-001', 'Skun Warna Hijau', '95mm', NULL, 'bh', 6, 'Material', '2026-12-24T02:29:38.175Z'),
  (750, 'VINIL-SKUN-017', 'Vinil Skun Warna Merah', '70mm', NULL, 'bh', 5, 'Material', '2026-12-24T02:29:38.175Z'),
  (751, 'VINIL-SKUN-018', 'Vinil Skun Warna Hitam', '70mm', NULL, 'bh', 5, 'Material', '2026-12-24T02:29:38.175Z'),
  (752, 'VINIL-SKUN-019', 'Vinil Skun Warna Kuning', '70mm', NULL, 'bh', 5, 'Material', '2026-12-24T02:29:38.175Z'),
  (753, 'VINIL-SKUN-020', 'Vinil Skun Warna Biru', '70mm', NULL, 'bh', 5, 'Material', '2026-12-24T02:29:38.175Z'),
  (754, 'SKUN-WARNA-002', 'Skun Warna Hijau', '70mm', NULL, 'bh', 5, 'Material', '2026-12-24T02:29:38.175Z'),
  (755, 'VINIL-SKUN-021', 'Vinil Skun Warna Merah', '50mm', NULL, 'bh', 5, 'Material', '2026-12-24T02:29:38.175Z'),
  (756, 'VINIL-SKUN-022', 'Vinil Skun Warna Hitam', '50mm', NULL, 'bh', 5, 'Material', '2026-12-24T02:29:38.175Z'),
  (757, 'VINIL-SKUN-023', 'Vinil Skun Warna Kuning', '50mm', NULL, 'bh', 5, 'Material', '2026-12-24T02:29:38.175Z'),
  (758, 'VINIL-SKUN-024', 'Vinil Skun Warna Biru', '50mm', NULL, 'bh', 5, 'Material', '2026-12-24T02:29:38.175Z'),
  (759, 'VINIL-SKUN-025', 'Vinil Skun Warna Merah', '25mm', NULL, 'bh', 11, 'Material', '2026-12-24T02:29:38.175Z'),
  (760, 'VINIL-SKUN-026', 'Vinil Skun Warna Hitam', '25mm', NULL, 'bh', 11, 'Material', '2026-12-24T02:29:38.175Z'),
  (761, 'VINIL-SKUN-027', 'Vinil Skun Warna Kuning', '25mm', NULL, 'bh', 11, 'Material', '2026-12-24T02:29:38.175Z'),
  (762, 'VINIL-SKUN-028', 'Vinil Skun Warna Biru', '25mm', NULL, 'bh', 11, 'Material', '2026-12-24T02:29:38.175Z'),
  (763, 'VINIL-SKUN-029', 'Vinil Skun Warna Merah', '16mm', NULL, 'bh', 14, 'Material', '2026-12-24T02:29:38.175Z'),
  (764, 'VINIL-SKUN-030', 'Vinil Skun Warna Hitam', '16mm', NULL, 'bh', 14, 'Material', '2026-12-24T02:29:38.175Z'),
  (765, 'VINIL-SKUN-031', 'Vinil Skun Warna Kuning', '16mm', NULL, 'bh', 14, 'Material', '2026-12-24T02:29:38.175Z'),
  (766, 'VINIL-SKUN-032', 'Vinil Skun Warna Biru', '16mm', NULL, 'bh', 14, 'Material', '2026-12-24T02:29:38.175Z'),
  (767, 'SKUN-WARNA-003', 'Skun Warna Hijau', '16mm', NULL, 'bh', 14, 'Material', '2026-12-24T02:29:38.175Z'),
  (768, 'VINIL-SKUN-033', 'Vinil Skun Warna Merah', '10mm', NULL, 'bh', 27, 'Material', '2026-12-24T02:29:38.175Z'),
  (769, 'VINIL-SKUN-034', 'Vinil Skun Warna Hitam', '10mm', NULL, 'bh', 27, 'Material', '2026-12-24T02:29:38.175Z'),
  (770, 'VINIL-SKUN-035', 'Vinil Skun Warna Kuning', '10mm', NULL, 'bh', 27, 'Material', '2026-12-24T02:29:38.175Z'),
  (771, 'VINIL-SKUN-036', 'Vinil Skun Warna Biru', '10mm', NULL, 'bh', 27, 'Material', '2026-12-24T02:29:38.175Z'),
  (772, 'SKUN-WARNA-004', 'Skun Warna Hijau', '10mm', NULL, 'bh', 27, 'Material', '2026-12-24T02:29:38.175Z'),
  (773, 'VINIL-SKUN-037', 'Vinil Skun Warna Merah', '6mm', NULL, 'bh', 16, 'Material', '2026-12-24T02:29:38.175Z'),
  (774, 'VINIL-SKUN-038', 'Vinil Skun Warna Hitam', '6mm', NULL, 'bh', 16, 'Material', '2026-12-24T02:29:38.175Z'),
  (775, 'VINIL-SKUN-039', 'Vinil Skun Warna Kuning', '6mm', NULL, 'bh', 16, 'Material', '2026-12-24T02:29:38.175Z'),
  (776, 'VINIL-SKUN-040', 'Vinil Skun Warna Biru', '6mm', NULL, 'bh', 16, 'Material', '2026-12-24T02:29:38.175Z'),
  (777, 'SKUN-WARNA-005', 'Skun Warna Hijau', '6mm', NULL, 'bh', 16, 'Material', '2026-12-24T02:29:38.175Z'),
  (778, 'BESI-UNP-005', 'Besi UNP', '10mm', NULL, 'btg', 30, 'Material', '2026-12-24T02:29:38.175Z'),
  (779, 'CHECK-VALVE-001', 'Check Valve', '4in', NULL, 'bh', 1, 'Material', '2026-12-24T02:29:38.175Z'),
  (780, 'GATE-VALVE-005', 'Gate Valve', '4in', NULL, 'bh', 7, 'Material', '2026-12-24T02:29:38.175Z');

-- ----------------------------------------------------------------------------
-- BAGIAN 4: RESET SEQUENCE ID TABEL public.barang
-- ----------------------------------------------------------------------------
SELECT setval(pg_get_serial_sequence('public.barang', 'id'), COALESCE((SELECT MAX(id) FROM public.barang), 1), true);

-- ----------------------------------------------------------------------------
-- BAGIAN 5: INSERT RIWAYAT public.barang_masuk (353 baris: SJ 3, 4, 5)
-- Melanjutkan id setelah 202 -> id 203 s/d 555
-- ----------------------------------------------------------------------------
INSERT INTO public.barang_masuk (id, kode_barang, nama_barang, ukuran_barang, spesifikasi_barang, satuan_barang, kategori, jumlah_barang_masuk, tanggal_pengiriman, keterangan) OVERRIDING SYSTEM VALUE VALUES
  (203, 'LEM-001', 'Lem PVC', '400gram', NULL, 'klg', 'Material', 4, '2026-10-20', 'Merk: Super Glue'), -- SJ 3 (sj.id=203)
  (204, 'ELBOW-PVC-001', 'Elbow PVC Class AW', '2"', NULL, 'bh', 'Material', 20, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=204)
  (205, 'ELBOW-PVC-002', 'Elbow PVC Class AW', '11/2"', NULL, 'bh', 'Material', 24, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=205)
  (206, 'ELBOW-PVC-003', 'Elbow PVC Class AW', '1"', NULL, 'bh', 'Material', 38, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=206)
  (207, 'ELBOW-PVC-004', 'Elbow PVC Class AW', '3/4"', NULL, 'bh', 'Material', 92, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=207)
  (208, 'ELBOW-PVC-005', 'Elbow PVC Class AW 45', '2"', NULL, 'bh', 'Material', 28, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=208)
  (209, 'ELBOW-PVC-006', 'Elbow PVC Class D', '4"', NULL, 'bh', 'Material', 6, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=209)
  (210, 'ELBOW-PVC-007', 'Elbow PVC Class D45', '4"', NULL, 'bh', 'Material', 8, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=210)
  (211, 'TEE-PVC-012', 'Tee PVC Class AW', '2"', NULL, 'bh', 'Material', 16, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=211)
  (212, 'TEE-PVC-013', 'Tee PVC Class AW', '11/2"', NULL, 'bh', 'Material', 32, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=212)
  (213, 'TEE-PVC-014', 'Tee PVC Class AW', '1"', NULL, 'bh', 'Material', 37, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=213)
  (214, 'TEE-PVC-015', 'Tee PVC Class AW', '3/4"', NULL, 'bh', 'Material', 24, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=214)
  (215, 'TY-PVC-001', 'TY PVC Class D', '4"', NULL, 'bh', 'Material', 4, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=215)
  (216, 'TY-PVC-002', 'TY PVC Class D', '2"', NULL, 'bh', 'Material', 8, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=216)
  (217, 'REDUSER-PVC-001', 'Reduser PVC Class AW', '2x1/1/2"', NULL, 'bh', 'Material', 8, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=217)
  (218, 'REDUSER-PVC-002', 'Reduser PVC Class AW', '11/2"x1"', NULL, 'bh', 'Material', 10, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=218)
  (219, 'REDUSER-PVC-003', 'Reduser PVC Class AW', '1"x3/4"', NULL, 'bh', 'Material', 37, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=219)
  (220, 'SOCK-PVC-001', 'Sock PVC Class AW', '1"', NULL, 'bh', 'Material', 35, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=220)
  (221, 'SOCK-PVC-002', 'Sock PVC Class AW', '3/4"', NULL, 'bh', 'Material', 30, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=221)
  (222, 'COPPER-ROD-002', 'Copper Rod', '2M"xdrat 2sisi x5/8"', NULL, 'btg', 'Material', 42, '2026-10-20', 'Merk: Lokal'), -- SJ 3 (sj.id=222)
  (223, 'SOCK-COPPER-001', 'Sock Copper Rod', '5/8"', NULL, 'pcs', 'Material', 60, '2026-10-20', 'Merk: Lokal'), -- SJ 3 (sj.id=223)
  (224, 'KLEM-COPER-001', 'Klem Coper Rod', '5/8"', NULL, 'bh', 'Material', 10, '2026-10-20', 'Merk: Lokal'), -- SJ 3 (sj.id=224)
  (225, 'KABEL-DATA-001', 'Kabel Data', 'UTP,CAT6,4Pair', NULL, 'roll', 'Material', 20, '2026-10-20', 'Merk: LS'), -- SJ 3 (sj.id=225)
  (226, 'ISOLASI-PIPA-012', 'Isolasi Pipa PVC', '2 1/8"x13mm', NULL, 'btg', 'Material', 32, '2026-10-20', 'Merk: Armaflex'), -- SJ 3 (sj.id=226)
  (227, 'ISOLASI-PIPA-013', 'Isolasi Pipa PVC', '1 5/8"x13mm', NULL, 'btg', 'Material', 32, '2026-10-20', 'Merk: Armaflex'), -- SJ 3 (sj.id=227)
  (228, 'ISOLASI-PIPA-014', 'Isolasi Pipa PVC', '1 1/8"x13mm', NULL, 'btg', 'Material', 128, '2026-10-20', 'Merk: Armaflex'), -- SJ 3 (sj.id=228)
  (229, 'ISOLASI-PIPA-015', 'Isolasi Pipa PVC', '7/8"x13mm', NULL, 'btg', 'Material', 84, '2026-10-20', 'Merk: Armaflex'), -- SJ 3 (sj.id=229)
  (230, 'PRESSURE-GAUGE-002', 'Pressure Gauge', '1/2"x4"x25K', NULL, 'bh', 'Material', 4, '2026-10-20', 'Merk: VPG'), -- SJ 3 (sj.id=230)
  (231, 'GATE-VALVE-001', 'Gate Valve', '1"', NULL, 'bh', 'Material', 3, '2026-10-20', 'Merk: Yuta'), -- SJ 3 (sj.id=231)
  (232, 'GATE-VALVE-002', 'Gate Valve', '1/2"', NULL, 'bh', 'Material', 3, '2026-10-20', 'Merk: Yuta'), -- SJ 3 (sj.id=232)
  (233, 'KABEL-ITC-001', 'Kabel ITC', '2x2x0,6mm', NULL, 'M''', 'Material', 1500, '2026-10-20', 'Merk: Supreme'), -- SJ 3 (sj.id=233)
  (234, 'KLEM-GANTUNG-003', 'Klem Gantung', NULL, NULL, 'bh', 'Material', 100, '2026-10-20', 'Merk: Lokal'), -- SJ 3 (sj.id=234)
  (235, 'KLEM-GANTUNG-003', 'Klem Gantung', NULL, NULL, 'bh', 'Material', 80, '2026-10-20', 'Merk: Lokal'), -- SJ 3 (sj.id=235)
  (236, 'DYNASET-002', 'Dynaset', NULL, NULL, 'bh', 'Material', 200, '2026-10-20', 'Merk: Lokal'), -- SJ 3 (sj.id=236)
  (237, 'DYNASET-002', 'Dynaset', NULL, NULL, 'bh', 'Material', 200, '2026-10-20', 'Merk: Lokal'), -- SJ 3 (sj.id=237)
  (238, 'SELANG-AIR-002', 'Selang Air Serat', '5/8"', NULL, 'M''', 'Alat Bantu', 60, '2026-10-20', 'Merk: Lokal'), -- SJ 3 (sj.id=238)
  (239, 'METERAN-ROLL-002', 'Meteran Roll', NULL, NULL, 'M''', 'Alat Bantu', 100, '2026-10-20', 'Merk: Lokal'), -- SJ 3 (sj.id=239)
  (240, 'TANG-CRAMPING-001', 'Tang Cramping', 'Cat 5e', NULL, 'bh', 'Alat Bantu', 1, '2026-10-20', 'Merk: Tekiro'), -- SJ 3 (sj.id=240)
  (241, 'STANG-003', 'Stang Gergaji Besi', '12"', NULL, 'bh', 'Alat Bantu', 2, '2026-10-20', 'Merk: Sandflex'), -- SJ 3 (sj.id=241)
  (242, 'MATA-GERINDA-002', 'Mata Gerinda Potong', '14"', NULL, 'bh', 'Material', 25, '2026-10-20', 'Merk: WD'), -- SJ 3 (sj.id=242)
  (243, 'CONNECTOR-001', 'Connector', 'RJ11', NULL, 'bh', 'Material', 150, '2026-10-20', 'Merk: Lokal'), -- SJ 3 (sj.id=243)
  (244, 'CONNECTOR-002', 'Connector', 'RJ45', NULL, 'bh', 'Material', 200, '2026-10-20', 'Merk: Belden'), -- SJ 3 (sj.id=244)
  (245, 'CONNECTOR-003', 'Connector', 'RJ45e', NULL, 'bh', 'Material', 800, '2026-10-20', 'Merk: Belden'), -- SJ 3 (sj.id=245)
  (246, 'TRACK-PER-001', 'Track Per', '15M''', NULL, 'bh', 'Alat Bantu', 4, '2026-10-20', 'Merk: Lokal'), -- SJ 3 (sj.id=246)
  (247, 'MATA-GERINDA-001', 'Mata Gerinda Potong', '4in', NULL, 'Pak', 'Material', 30, '2026-10-20', 'Merk: WD'), -- SJ 3 (sj.id=247)
  (248, 'KACAMATA-SAFETY-001', 'Kacamata Safety Bening', NULL, NULL, 'bh', 'Alat Bantu', 10, '2026-10-20', 'Merk: Lokal'), -- SJ 3 (sj.id=248)
  (249, 'TANG-CRAMPING-002', 'Tang Cramping', 'Cat6', NULL, 'bh', 'Alat Bantu', 1, '2026-10-20', 'Merk: Belden'), -- SJ 3 (sj.id=249)
  (250, 'TEST-PUMP-001', 'Test Pump Electric', NULL, NULL, 'unit', 'Alat Bantu', 1, '2026-10-20', 'Merk: Lokal'), -- SJ 3 (sj.id=250)
  (251, 'PIPA-BS-013', 'Pipa BS Medium Las', '2"', NULL, 'btg', 'Material', 5, '2026-10-20', 'Merk: Spindo'), -- SJ 3 (sj.id=251)
  (252, 'PIPA-BS-014', 'Pipa BS Medium Las', '1 1/4"', NULL, 'btg', 'Material', 7, '2026-10-20', 'Merk: Spindo'), -- SJ 3 (sj.id=252)
  (253, 'PIPA-BS-015', 'Pipa BS Medium Las', '1"', NULL, 'btg', 'Material', 6, '2026-10-20', 'Merk: Spindo'), -- SJ 3 (sj.id=253)
  (254, 'ELBOW-MEDIUM-001', 'Elbow Medium Las', NULL, NULL, 'bh', 'Material', 20, '2026-10-20', 'Merk: Ricon,FKK'), -- SJ 3 (sj.id=254)
  (255, 'ELBOW-MEDIUM-001', 'Elbow Medium Las', NULL, NULL, 'bh', 'Material', 8, '2026-10-20', 'Merk: Ricon.FKK'), -- SJ 3 (sj.id=255)
  (256, 'ELBOW-MEDIUM-001', 'Elbow Medium Las', NULL, NULL, 'bh', 'Material', 10, '2026-10-20', 'Merk: Ricon.FKK'), -- SJ 3 (sj.id=256)
  (257, 'PIPA-PVC-006', 'Pipa PVC Class AW Abu abu', '2 1/2"', NULL, 'btg', 'Material', 55, '2026-10-20', 'Merk: Supramas'), -- SJ 3 (sj.id=257)
  (258, 'PIPA-PVC-007', 'Pipa PVC Class AW Abu abu', '2"', NULL, 'btg', 'Material', 15, '2026-10-20', 'Merk: Supramas'), -- SJ 3 (sj.id=258)
  (259, 'PIPA-PVC-008', 'Pipa PVC Class AW Abu abu', '1 1/2"', NULL, 'btg', 'Material', 22, '2026-10-20', 'Merk: Supramas'), -- SJ 3 (sj.id=259)
  (260, 'PIPA-PVC-009', 'Pipa PVC Class AW Abu abu', '1"', NULL, 'btg', 'Material', 20, '2026-10-20', 'Merk: Supramas'), -- SJ 3 (sj.id=260)
  (261, 'PIPA-PVC-010', 'Pipa PVC Class AW Abu abu', '3/4"', NULL, 'btg', 'Material', 15, '2026-10-20', 'Merk: Supramas'), -- SJ 3 (sj.id=261)
  (262, 'TY-PVC-003', 'TY PVC Class AW', '1 1/2"', NULL, 'bh', 'Material', 4, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=262)
  (263, 'Y-PVC-001', 'Y PVC Clas AW', '4"', NULL, 'bh', 'Material', 4, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=263)
  (264, 'Y-PVC-002', 'Y PVC Clas AW', '4"x3"', NULL, 'bh', 'Material', 10, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=264)
  (265, 'Y-PVC-003', 'Y PVC Clas AW', '3"', NULL, 'bh', 'Material', 10, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=265)
  (266, 'Y-PVC-004', 'Y PVC Clas AW', '2 1/2"', NULL, 'bh', 'Material', 6, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=266)
  (267, 'Y-PVC-005', 'Y PVC Clas AW', '2"', NULL, 'bh', 'Material', 15, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=267)
  (268, 'Y-PVC-006', 'Y PVC Class D', '1 1/2"', NULL, 'bh', 'Material', 10, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=268)
  (269, 'REDUSER-PVC-004', 'Reduser PVC Class AW', '6"x4"', NULL, 'bh', 'Material', 20, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=269)
  (270, 'REDUSER-PVC-005', 'Reduser PVC Class AW', '3"x2 1/2"', NULL, 'bh', 'Material', 4, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=270)
  (271, 'REDUSER-PVC-006', 'Reduser PVC Class AW', '3"x2" 1/2"', NULL, 'bh', 'Material', 6, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=271)
  (272, 'REDUSER-PVC-007', 'Reduser PVC Class AW', '2 1/2"x2"', NULL, 'bh', 'Material', 10, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=272)
  (273, 'REDUSER-PVC-008', 'Reduser PVC Class AW', '2" 1 1/2"', NULL, 'bh', 'Material', 10, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=273)
  (274, 'DOP-PVC-001', 'Dop PVC Class AW', '4"', NULL, 'bh', 'Material', 10, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=274)
  (275, 'SOCK-PVC-002', 'Sock PVC Class AW', '3/4"', NULL, 'bh', 'Material', 30, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=275)
  (276, 'SOCK-PVC-001', 'Sock PVC Class AW', '1"', NULL, 'bh', 'Material', 30, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=276)
  (277, 'ELBOW-PVC-008', 'Elbow PVC Class AW', '4"', NULL, 'bh', 'Material', 4, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=277)
  (278, 'ELBOW-PVC-009', 'Elbow PVC Class AW', '3"', NULL, 'bh', 'Material', 9, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=278)
  (279, 'ELBOW-PVC-010', 'Elbow PVC Class AW', '2 1/2"', NULL, 'bh', 'Material', 40, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=279)
  (280, 'ELBOW-PVC-001', 'Elbow PVC Class AW', '2"', NULL, 'bh', 'Material', 50, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=280)
  (281, 'ELBOW-PVC-002', 'Elbow PVC Class AW', '1 1/2"', NULL, 'bh', 'Material', 50, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=281)
  (282, 'ELBOW-PVC-003', 'Elbow PVC Class AW', '1"', NULL, 'bh', 'Material', 60, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=282)
  (283, 'ELBOW-PVC-004', 'Elbow PVC Class AW', '3/4"', NULL, 'bh', 'Material', 50, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=283)
  (284, 'ELBOW-PVC-011', 'Elbow PVC Class 45', '4"', NULL, 'bh', 'Material', 4, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=284)
  (285, 'ELBOW-PVC-012', 'Elbow PVC Class 45', '3"', NULL, 'bh', 'Material', 8, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=285)
  (286, 'ELBOW-PVC-013', 'Elbow PVC Class 45', '2 1/2"', NULL, 'bh', 'Material', 4, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=286)
  (287, 'ELBOW-PVC-014', 'Elbow PVC Class 45', '2"', NULL, 'bh', 'Material', 10, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=287)
  (288, 'ELBOW-PVC-015', 'Elbow PVC Class 45', '1 1/2"', NULL, 'bh', 'Material', 10, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=288)
  (289, 'TEE-PVC-014', 'Tee PVC Class AW', '1"', NULL, 'bh', 'Material', 10, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=289)
  (290, 'TEE-PVC-015', 'Tee PVC Class AW', '3/4"', NULL, 'bh', 'Material', 10, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=290)
  (291, 'TY-PVC-004', 'TY PVC Class AW', '4"', NULL, 'bh', 'Material', 2, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=291)
  (292, 'TY-PVC-005', 'TY PVC Class AW', '4"x3"', NULL, 'bh', 'Material', 1, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=292)
  (293, 'TY-PVC-006', 'TY PVC Class AW', '3"', NULL, 'bh', 'Material', 4, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=293)
  (294, 'TY-PVC-007', 'TY PVC Class AW', '3"x2"', NULL, 'bh', 'Material', 4, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=294)
  (295, 'TY-PVC-008', 'TY PVC Class AW', '2"', NULL, 'bh', 'Material', 2, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=295)
  (296, 'TEE-PVC-016', 'Tee PVC Class AW', '4x2"', NULL, 'bh', 'Material', 5, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=296)
  (297, 'TEE-PVC-017', 'Tee PVC Class AW', '4"x2 1/2"', NULL, 'bh', 'Material', 5, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=297)
  (298, 'TEE-PVC-018', 'Tee PVC Class AW', '4"x3"', NULL, 'bh', 'Material', 5, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=298)
  (299, 'TEE-PVC-019', 'Tee PVC Class AW', '2" x 1 1/2"', NULL, 'bh', 'Material', 3, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=299)
  (300, 'REDUSER-PVC-009', 'Reduser PVC Class AW', '2"x 1 1/2"', NULL, 'bh', 'Material', 5, '2026-10-20', 'Merk: Rucika'), -- SJ 3 (sj.id=300)
  (301, 'SEPATU-SAFETY-004', 'Sepatu Safety', '41', NULL, 'psg', 'Alat Bantu', 3, '2026-10-20', 'Merk: Setara'), -- SJ 3 (sj.id=301)
  (302, 'SEPATU-SAFETY-005', 'Sepatu Safety', '42', NULL, 'psg', 'Alat Bantu', 1, '2026-10-20', 'Merk: Setara'), -- SJ 3 (sj.id=302)
  (303, 'SEPATU-SAFETY-006', 'Sepatu Safety', '43', NULL, 'psg', 'Alat Bantu', 2, '2026-10-20', 'Merk: Setara'), -- SJ 3 (sj.id=303)
  (304, 'SEPATU-BOOT-002', 'Sepatu Boot Hijau', '41', NULL, 'psg', 'Alat Bantu', 8, '2026-10-20', 'Merk: AP'), -- SJ 3 (sj.id=304)
  (305, 'SEPATU-BOOT-003', 'Sepatu Boot Hijau', '43', NULL, 'psg', 'Alat Bantu', 10, '2026-10-20', 'Merk: AP'), -- SJ 3 (sj.id=305)
  (306, 'DOUBLE-NAPPLE-001', 'Double Napple BS Drat Medium', '1/2"', NULL, 'bh', 'Material', 5, '2026-10-20', 'Merk: TSP'), -- SJ 3 (sj.id=306)
  (307, 'DOUBLE-NAPPLE-002', 'Double Napple BS Drat Medium', '1"', NULL, 'bh', 'Material', 5, '2026-10-20', 'Merk: TSP'), -- SJ 3 (sj.id=307)
  (308, 'BHUSING-BS-001', 'Bhusing BS Drat Medium', '1"x1/2"', NULL, 'bh', 'Material', 4, '2026-10-20', 'Merk: TSP'), -- SJ 3 (sj.id=308)
  (309, 'TEE-BS-014', 'Tee BS Drat Medium', '1"', NULL, 'bh', 'Material', 5, '2026-10-20', 'Merk: TSP'), -- SJ 3 (sj.id=309)
  (310, 'ELBOW-BS-001', 'Elbow BS Drat Medium', '1"', NULL, 'bh', 'Material', 10, '2026-10-20', 'Merk: TSP'), -- SJ 3 (sj.id=310)
  (311, 'PLUG-BS-001', 'Plug BS Drat Medium', '1"', NULL, 'bh', 'Material', 10, '2026-10-20', 'Merk: TSP'), -- SJ 3 (sj.id=311)
  (312, 'PLUG-BS-002', 'Plug BS Drat Medium', '1/2"', NULL, 'bh', 'Material', 10, '2026-10-20', 'Merk: TSP'), -- SJ 3 (sj.id=312)
  (313, 'ANALIZER-002', 'Analizer', 'VMG-2-R410-B', NULL, 'set', 'Alat Bantu', 1, '2026-10-20', 'Merk: Value'), -- SJ 3 (sj.id=313)
  (314, 'CHARGING-VALVE-002', 'Charging Valve', 'R32 & R410', NULL, 'bh', 'Alat Bantu', 2, '2026-10-20', 'Merk: Value'), -- SJ 3 (sj.id=314)
  (315, 'CUTTER-PIPA-002', 'Cutter Pipa Tembaga', 'VTC32', NULL, 'bh', 'Alat Bantu', 1, '2026-10-20', 'Merk: Value'), -- SJ 3 (sj.id=315)
  (316, 'FLARING-PIPA-001', 'Flaring Pipa Tembaga', 'VFT-808 E', NULL, 'set', 'Alat Bantu', 1, '2026-10-20', 'Merk: Value'), -- SJ 3 (sj.id=316)
  (317, 'MARGER-INSTALASI-001', 'Marger Instalasi', '3005A', NULL, 'set', 'Alat Bantu', 1, '2026-10-20', 'Merk: Kyuoritsu'), -- SJ 3 (sj.id=317)
  (318, 'PENTIL-PIPA-002', 'Pentil Pipa Tembaga', '1/4"', NULL, 'bh', 'Alat Bantu', 100, '2026-10-20', 'Merk: Lokal'), -- SJ 3 (sj.id=318)
  (319, 'KLEM-CINCIN-002', 'Klem Cincin', '1/2"', NULL, 'bh', 'Alat Bantu', 20, '2026-10-20', 'Merk: Lokal'), -- SJ 3 (sj.id=319)
  (320, 'BENDING-002', 'Bending Pipa Conduit', '20mm', NULL, 'bh', 'Alat Bantu', 4, '2026-10-20', 'Merk: Lokal'), -- SJ 3 (sj.id=320)
  (321, 'TANG-PRES-001', 'Tang Pres Skun Manual', '1.25mm sd 16mm', NULL, 'bh', 'Alat Bantu', 1, '2026-10-20', 'Merk: Lokal'), -- SJ 3 (sj.id=321)
  (322, 'TANG-AMPERE-002', 'Tang Ampere', '2007', NULL, 'bh', 'Alat Bantu', 1, '2026-10-20', 'Merk: Kyuoritsu'), -- SJ 3 (sj.id=322)
  (323, 'KUNCI-INGGRIS-004', 'Kunci Inggris', '8"', NULL, 'bh', 'Alat Bantu', 1, '2026-10-20', 'Merk: Lokal'), -- SJ 3 (sj.id=323)
  (324, 'KUAS-CAT-003', 'Kuas Cat', '2"', NULL, 'bh', 'Alat Bantu', 20, '2026-10-20', 'Merk: lokal'), -- SJ 3 (sj.id=324)
  (325, 'FACE-SHIELD-002', 'Face Shield Transparan', NULL, NULL, 'bh', 'Alat Bantu', 2, '2026-10-20', 'Merk: Lokal'), -- SJ 3 (sj.id=325)
  (326, 'KAWAT-LAS-002', 'Kawat Las', 'LB52,2,6mm', NULL, 'pak', 'Material', 20, '2026-10-20', 'Merk: Setara'), -- SJ 3 (sj.id=326)
  (327, 'SIKU-MAGNET-001', 'Siku Magnet', '3"', NULL, 'bh', 'Alat Bantu', 4, '2026-10-20', 'Merk: Lokal'), -- SJ 3 (sj.id=327)
  (328, 'PER-BENDING-001', 'Per Bending', '1/4" sd 5/8"', NULL, 'set', 'Alat Bantu', 1, '2026-10-20', 'Merk: Lokal'), -- SJ 3 (sj.id=328)
  (329, 'WRAPPING-PIPA-001', 'Wrapping Pipa Besi', '150mmx10M''', NULL, 'roll', 'Material', 75, '2026-10-20', 'Merk: Blumen'), -- SJ 3 (sj.id=329)
  (330, 'MESIN-VACUM-002', 'Mesin Vacum AC c/w Oli', 'VE1200N', NULL, 'unit', 'Alat Bantu', 1, '2026-10-20', 'Merk: Value'), -- SJ 3 (sj.id=330)
  (331, 'KAWAT-LAS-008', 'Kawat Las Perak', NULL, NULL, 'btg', 'Material', 100, '2026-10-20', 'Merk: Lokal'), -- SJ 3 (sj.id=331)
  (332, 'TANG-PRES-002', 'Tang Pres Skun Hidrolik', '16mmsd 500mm', NULL, 'set', 'Alat Bantu', 1, '2026-10-20', 'Merk: Setara'), -- SJ 3 (sj.id=332)
  (333, 'AUTOMATIC-002', 'Automatic Air Vent', '1"', NULL, 'bh', 'Material', 2, '2026-10-20', 'Merk: Weflo'), -- SJ 3 (sj.id=333)
  (334, 'SWING-CHECK-001', 'Swing Check Valve', '2"', NULL, 'bh', 'Material', 10, '2026-10-20', 'Merk: Yuta'), -- SJ 3 (sj.id=334)
  (335, 'AC-SPLIT-001', 'AC Split', '1PK', NULL, 'set', 'Material', 2, '2026-10-20', 'Merk: Midea'), -- SJ 3 (sj.id=335)
  (336, 'INDOOR-001', '- Indoor', '1PK', NULL, 'unit', 'Material', 2, '2026-10-20', 'Merk: '), -- SJ 3 (sj.id=336)
  (337, 'OUTDOOR-001', '- Outdoor', '1PK', NULL, 'unit', 'Material', 2, '2026-10-20', 'Merk: '), -- SJ 3 (sj.id=337)
  (338, 'PIPA-TEMBAGA-001', '- Pipa Tembaga', '3/8x3M"', NULL, 'roll', 'Material', 2, '2026-10-20', 'Merk: '), -- SJ 3 (sj.id=338)
  (339, 'BARANG-001', '-', '1PK', NULL, 'roll', 'Material', 2, '2026-10-20', 'Merk: '), -- SJ 3 (sj.id=339)
  (340, 'KURSI-KANTOR-001', 'Kursi Kantor', NULL, NULL, 'bh', 'Alat Bantu', 10, '2026-10-20', 'Merk: Lokal'), -- SJ 3 (sj.id=340)
  (341, 'SOCK-DRAT-001', 'Sock Drat Luar PVC', '2"', NULL, 'bh', 'Material', 20, '2026-10-30', 'Merk: Rucika'), -- SJ 4 (sj.id=341)
  (342, 'BALL-VALVE-004', 'Ball Valve PVC', '2 1/2"', NULL, 'bh', 'Material', 20, '2026-10-30', 'Merk: Onda'), -- SJ 4 (sj.id=342)
  (343, 'BALL-VALVE-005', 'Ball Valve PVC', '1"', NULL, 'bh', 'Material', 5, '2026-10-30', 'Merk: Onda'), -- SJ 4 (sj.id=343)
  (344, 'BALL-VALVE-006', 'Ball Valve PVC', '2"', NULL, 'bh', 'Material', 15, '2026-10-30', 'Merk: Onda'), -- SJ 4 (sj.id=344)
  (345, 'WATER-MUR-003', 'Water Mur PVC', '2"', NULL, 'bh', 'Material', 8, '2026-10-30', 'Merk: Onda'), -- SJ 4 (sj.id=345)
  (346, 'PIPA-PPR-001', 'Pipa PPR PN 20', '1 1/2"', NULL, 'btg', 'Material', 100, '2026-10-30', 'Merk: Asialing'), -- SJ 4 (sj.id=346)
  (347, 'PIPA-PPR-001', 'Pipa PPR PN 20', '1 1/2"', NULL, 'btg', 'Material', 100, '2026-10-30', 'Merk: Asialing'), -- SJ 4 (sj.id=347)
  (348, 'PIPA-PPR-002', 'Pipa PPR PN 20', '1"', NULL, 'btg', 'Material', 80, '2026-10-30', 'Merk: Asialing'), -- SJ 4 (sj.id=348)
  (349, 'TEE-PPR-001', 'Tee PPR PN 25', '1 1/2"', NULL, 'bh', 'Material', 10, '2026-10-30', 'Merk: Asialing'), -- SJ 4 (sj.id=349)
  (350, 'TEE-PPR-001', 'Tee PPR PN 25', '1 1/2"', NULL, 'bh', 'Material', 10, '2026-10-30', 'Merk: Asialing'), -- SJ 4 (sj.id=350)
  (351, 'SOCK-PPR-001', 'Sock PPR PN 25', '1 1/2"', NULL, 'bh', 'Material', 15, '2026-10-30', 'Merk: Asialing'), -- SJ 4 (sj.id=351)
  (352, 'SOCK-PPR-001', 'Sock PPR PN 25', '1 1/2"', NULL, 'bh', 'Material', 15, '2026-10-30', 'Merk: Asialing'), -- SJ 4 (sj.id=352)
  (353, 'SOCK-PPR-002', 'Sock PPR PN 25', '1"', NULL, 'bh', 'Material', 15, '2026-10-30', 'Merk: Asialing'), -- SJ 4 (sj.id=353)
  (354, 'ELBOW-PPR-001', 'Elbow PPR PN 25', '1 1/2"', NULL, 'bh', 'Material', 20, '2026-10-30', 'Merk: Asialing'), -- SJ 4 (sj.id=354)
  (355, 'ELBOW-PPR-001', 'Elbow PPR PN 25', '1 1/2"', NULL, 'bh', 'Material', 20, '2026-10-30', 'Merk: Asialing'), -- SJ 4 (sj.id=355)
  (356, 'ELBOW-PPR-002', 'Elbow PPR PN 25', '1"', NULL, 'bh', 'Material', 30, '2026-10-30', 'Merk: Asialing'), -- SJ 4 (sj.id=356)
  (357, 'SOCK-DRAT-002', 'Sock Drat Luar PPR', '1 1/2"', NULL, 'bh', 'Material', 10, '2026-10-30', 'Merk: Asialing'), -- SJ 4 (sj.id=357)
  (358, 'SOCK-DRAT-002', 'Sock Drat Luar PPR', '1 1/2"', NULL, 'bh', 'Material', 20, '2026-10-30', 'Merk: Asialing'), -- SJ 4 (sj.id=358)
  (359, 'SOCK-DRAT-003', 'Sock Drat Luar PPR', '1"', NULL, 'bh', 'Material', 10, '2026-10-30', 'Merk: Asialing'), -- SJ 4 (sj.id=359)
  (360, 'SOCK-DRAT-004', 'Sock Drat Dalam PPR', '1 1/2"', NULL, 'bh', 'Material', 10, '2026-10-30', 'Merk: Asialing'), -- SJ 4 (sj.id=360)
  (361, 'SOCK-DRAT-004', 'Sock Drat Dalam PPR', '1 1/2"', NULL, 'bh', 'Material', 20, '2026-10-30', 'Merk: Asialing'), -- SJ 4 (sj.id=361)
  (362, 'SOCK-DRAT-005', 'Sock Drat Dalam PPR', '1"', NULL, 'bh', 'Material', 10, '2026-10-30', 'Merk: Asialing'), -- SJ 4 (sj.id=362)
  (363, 'SOCK-DRAT-006', 'Sock Drat Luar PVC', '1"', NULL, 'bh', 'Material', 10, '2026-10-30', 'Merk: Rucika - AW'), -- SJ 4 (sj.id=363)
  (364, 'SOCK-DRAT-007', 'Sock Drat Luar PVC', '1 1/2"', NULL, 'bh', 'Material', 15, '2026-10-30', 'Merk: Rucika - AW'), -- SJ 4 (sj.id=364)
  (365, 'SOCK-DRAT-007', 'Sock Drat Luar PVC', '1 1/2"', NULL, 'bh', 'Material', 20, '2026-10-30', 'Merk: Rucika - AW'), -- SJ 4 (sj.id=365)
  (366, 'SOCK-DRAT-008', 'Sock Drat Dalam PVC', '1"', NULL, 'bh', 'Material', 10, '2026-10-30', 'Merk: Rucika - AW'), -- SJ 4 (sj.id=366)
  (367, 'SOCK-DRAT-009', 'Sock Drat Dalam PVC', '1 1/2"', NULL, 'bh', 'Material', 15, '2026-10-30', 'Merk: Rucika - AW'), -- SJ 4 (sj.id=367)
  (368, 'SOCK-DRAT-009', 'Sock Drat Dalam PVC', '1 1/2"', NULL, 'bh', 'Material', 24, '2026-10-30', 'Merk: Rucika - AW'), -- SJ 4 (sj.id=368)
  (369, 'BESI-UNP-004', 'Besi UNP', '150mm', NULL, 'btg', 'Material', 6, '2026-10-30', 'Merk: Lokal - Dipotong dua'), -- SJ 4 (sj.id=369)
  (370, 'BESI-UNP-001', 'Besi UNP', '100mm', NULL, 'btg', 'Material', 10, '2026-10-30', 'Merk: Lokal - Dipotong dua'), -- SJ 4 (sj.id=370)
  (371, 'BESI-UNP-001', 'Besi UNP', '100mm', NULL, 'btg', 'Material', 20, '2026-10-30', 'Merk: Lokal - Dipotong dua'), -- SJ 4 (sj.id=371)
  (372, 'BESI-UNP-003', 'Besi UNP', '50mm', NULL, 'btg', 'Material', 40, '2026-10-30', 'Merk: Lokal - Dipotong dua'), -- SJ 4 (sj.id=372)
  (373, 'BESI-SIKU-003', 'Besi Siku Full', '50mm', NULL, 'btg', 'Material', 25, '2026-10-30', 'Merk: Lokal - Dipotong dua'), -- SJ 4 (sj.id=373)
  (374, 'BESI-SIKU-003', 'Besi Siku Full', '50mm', NULL, 'btg', 'Material', 20, '2026-10-30', 'Merk: Lokal - Dipotong dua'), -- SJ 4 (sj.id=374)
  (375, 'BESI-SIKU-004', 'Besi Siku Non Full', '40mm', NULL, 'btg', 'Material', 40, '2026-10-30', 'Merk: Lokal - Dipotong dua'), -- SJ 4 (sj.id=375)
  (376, 'BESI-SIKU-004', 'Besi Siku Non Full', '40mm', NULL, 'btg', 'Material', 35, '2026-10-30', 'Merk: Lokal - Dipotong dua'), -- SJ 4 (sj.id=376)
  (377, 'BESI-SIKU-005', 'Besi Siku Non Full', '30mm', NULL, 'btg', 'Material', 80, '2026-10-30', 'Merk: Lokal - Dipotong dua'), -- SJ 4 (sj.id=377)
  (378, 'KLEM-GANTUNG-004', 'Klem Gantung Komplit', '4"', NULL, 'set', 'Material', 150, '2026-10-30', 'Merk: Lokal'), -- SJ 4 (sj.id=378)
  (379, 'KLEM-GANTUNG-005', 'Klem Gantung Komplit', '3"', NULL, 'set', 'Material', 100, '2026-10-30', 'Merk: Lokal'), -- SJ 4 (sj.id=379)
  (380, 'KLEM-GANTUNG-006', 'Klem Gantung Komplit', '2 1/2"', NULL, 'set', 'Material', 250, '2026-10-30', 'Merk: Lokal'), -- SJ 4 (sj.id=380)
  (381, 'KLEM-GANTUNG-007', 'Klem Gantung Komplit', '2"', NULL, 'set', 'Material', 200, '2026-10-30', 'Merk: Lokal'), -- SJ 4 (sj.id=381)
  (382, 'KLEM-GANTUNG-007', 'Klem Gantung Komplit', '2"', NULL, 'set', 'Material', 116, '2026-10-30', 'Merk: Lokal'), -- SJ 4 (sj.id=382)
  (383, 'KLEM-GANTUNG-008', 'Klem Gantung Komplit', '1 1/2"', NULL, 'set', 'Material', 313, '2026-10-30', 'Merk: Lokal'), -- SJ 4 (sj.id=383)
  (384, 'KLEM-GANTUNG-008', 'Klem Gantung Komplit', '1 1/2"', NULL, 'set', 'Material', 313, '2026-10-30', 'Merk: Lokal'), -- SJ 4 (sj.id=384)
  (385, 'KLEM-GANTUNG-009', 'Klem Gantung Komplit', '1 1/4"', NULL, 'set', 'Material', 442, '2026-10-30', 'Merk: Lokal'), -- SJ 4 (sj.id=385)
  (386, 'KLEM-GANTUNG-009', 'Klem Gantung Komplit', '1 1/4"', NULL, 'set', 'Material', 447, '2026-10-30', 'Merk: Lokal'), -- SJ 4 (sj.id=386)
  (387, 'KLEM-GANTUNG-010', 'Klem Gantung Komplit', '1"', NULL, 'set', 'Material', 670, '2026-10-30', 'Merk: Lokal'), -- SJ 4 (sj.id=387)
  (388, 'KLEM-GANTUNG-010', 'Klem Gantung Komplit', '1"', NULL, 'set', 'Material', 792, '2026-10-30', 'Merk: Lokal'), -- SJ 4 (sj.id=388)
  (389, 'DYNABOLT-002', 'Dynabolt', '10mm x 5cm', NULL, 'bh', 'Material', 250, '2026-10-30', 'Merk: Lokal'), -- SJ 4 (sj.id=389)
  (390, 'DYNABOLT-002', 'Dynabolt', '10mm x 5cm', NULL, 'bh', 'Material', 500, '2026-10-30', 'Merk: Lokal'), -- SJ 4 (sj.id=390)
  (391, 'DYNASET-003', 'Dynaset', 'M10', NULL, 'bh', 'Material', 600, '2026-10-30', 'Merk: Lokal'), -- SJ 4 (sj.id=391)
  (392, 'DYNABOLT-003', 'Dynabolt', 'M12 x 50mm', NULL, 'bh', 'Material', 500, '2026-10-30', 'Merk: Lokal'), -- SJ 4 (sj.id=392)
  (393, 'DYNABOLT-004', 'Dynabolt', 'M12 x 70mm', NULL, 'bh', 'Material', 150, '2026-10-30', 'Merk: Lokal'), -- SJ 4 (sj.id=393)
  (394, 'DYNABOLT-004', 'Dynabolt', 'M12 x 70mm', NULL, 'bh', 'Material', 400, '2026-10-30', 'Merk: Lokal'), -- SJ 4 (sj.id=394)
  (395, 'DYNASET-004', 'Dynaset', 'M12', NULL, 'bh', 'Material', 2000, '2026-10-30', 'Merk: Lokal'), -- SJ 4 (sj.id=395)
  (396, 'DYNASET-004', 'Dynaset', 'M12', NULL, 'bh', 'Material', 1383, '2026-10-30', 'Merk: Lokal'), -- SJ 4 (sj.id=396)
  (397, 'AIR-VENT-001', 'Air Vent BR', '1/2"', NULL, 'bh', 'Material', 2, '2026-10-30', 'Merk: Calefi'), -- SJ 4 (sj.id=397)
  (398, 'AIR-VENT-001', 'Air Vent BR', '1/2"', NULL, 'bh', 'Material', 2, '2026-10-30', 'Merk: Calefi'), -- SJ 4 (sj.id=398)
  (399, 'GATE-VALVE-001', 'Gate Valve', '1"', NULL, 'bh', 'Material', 8, '2026-10-30', 'Merk: Yuta'), -- SJ 4 (sj.id=399)
  (400, 'CAT-ZINROMATE-001', 'Cat Zinromate', '20kg', NULL, 'pail', 'Material', 2, '2026-10-30', 'Merk: Kansai'), -- SJ 4 (sj.id=400)
  (401, 'CAT-ZINROMATE-001', 'Cat Zinromate', '20kg', NULL, 'pail', 'Material', 3, '2026-10-30', 'Merk: Kansai'), -- SJ 4 (sj.id=401)
  (402, 'CAT-WARNA-001', 'Cat Warna Merah', '20kg', NULL, 'pail', 'Material', 4, '2026-10-30', 'Merk: Kansai'), -- SJ 4 (sj.id=402)
  (403, 'CAT-WARNA-001', 'Cat Warna Merah', '20kg', NULL, 'pail', 'Material', 4, '2026-10-30', 'Merk: Kansai'), -- SJ 4 (sj.id=403)
  (404, 'THINNER-003', 'Thinner', '20 ltr', NULL, 'jrgn', 'Material', 3, '2026-10-30', 'Merk: Lokal'), -- SJ 4 (sj.id=404)
  (405, 'KARET-002', 'Karet Packing', '4mm', NULL, 'mtr', 'Material', 4, '2026-10-30', 'Merk: Lokal'), -- SJ 4 (sj.id=405)
  (406, 'KARET-002', 'Karet Packing', '4mm', NULL, 'mtr', 'Material', 5, '2026-10-30', 'Merk: Lokal'), -- SJ 4 (sj.id=406)
  (407, 'GUNTING-PPR-001', 'Gunting PPR', '42mm', NULL, 'bh', 'Alat Bantu', 2, '2026-10-30', 'Merk: Lokal'), -- SJ 4 (sj.id=407)
  (408, 'MUR-BAUT-001', 'Mur Baut c/w ring per & ring plat', '16mm x 3"', NULL, 'bh', 'Material', 200, '2026-10-30', 'Merk: Lokal'), -- SJ 4 (sj.id=408)
  (409, 'MUR-BAUT-001', 'Mur Baut c/w ring per & ring plat', '16mm x 3"', NULL, 'bh', 'Material', 300, '2026-10-30', 'Merk: Lokal'), -- SJ 4 (sj.id=409)
  (410, 'MUR-BAUT-002', 'Mur Baut c/w ring per & ring plat', 'M20 x 3"', NULL, 'set', 'Material', 200, '2026-10-30', 'Merk: Lokal'), -- SJ 4 (sj.id=410)
  (411, 'MUR-BAUT-002', 'Mur Baut c/w ring per & ring plat', 'M20 x 3"', NULL, 'set', 'Material', 300, '2026-10-30', 'Merk: Lokal'), -- SJ 4 (sj.id=411)
  (412, 'ELEMENT-PPR-001', 'Element PPR', '20 sd 63mm', NULL, 'set', 'Alat Bantu', 2, '2026-10-30', 'Merk: Fukushima'), -- SJ 4 (sj.id=412)
  (413, 'SENTER-LED-001', 'Senter Led', 'MT3-050', NULL, 'bh', 'Alat Bantu', 2, '2026-10-30', 'Merk: Meval'), -- SJ 4 (sj.id=413)
  (414, 'SENTER-KEPALA-001', 'Senter Kepala', NULL, NULL, 'bh', 'Alat Bantu', 2, '2026-10-30', 'Merk: Aoki'), -- SJ 4 (sj.id=414)
  (415, 'LASER-LIGHT-001', 'Laser Light Pointer', '303 Hijau', NULL, 'bh', 'Alat Bantu', 2, '2026-10-30', 'Merk: Lokal'), -- SJ 4 (sj.id=415)
  (416, 'REGULATOR-GAS-001', 'Regulator Gas Oxygen', NULL, NULL, 'bh', 'Alat Bantu', 1, '2026-10-30', 'Merk: Max'), -- SJ 4 (sj.id=416)
  (417, 'TEDUS-CAB-001', 'Tedus Cab 4', '20mm', NULL, 'bh', 'Material', 200, '2026-12-03', 'Merk: Andaru'), -- SJ 5 (sj.id=417)
  (418, 'TEDUS-CAB-001', 'Tedus Cab 4', '20mm', NULL, 'bh', 'Material', 400, '2026-12-03', 'Merk: Andaru'), -- SJ 5 (sj.id=418)
  (419, 'SOCK-CONDUIT-001', 'Sock Conduit', '20mm', NULL, 'bh', 'Material', 3000, '2026-12-03', 'Merk: Andaru'), -- SJ 5 (sj.id=419)
  (420, 'TEE-BS-015', 'Tee BS Las SCH 40', '2 1/2" x 1 1/2"', NULL, 'bh', 'Material', 22, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=420)
  (421, 'TEE-BS-016', 'Tee BS Las SCH 40', '2 1/2" x 1 1/4"', NULL, 'bh', 'Material', 22, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=421)
  (422, 'TEE-BS-017', 'Tee BS Las SCH 40', '2 1/2" x 1"', NULL, 'bh', 'Material', 30, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=422)
  (423, 'REDUSER-BS-005', 'Reduser BS SCH 40', '6" x 4"', NULL, 'bh', 'Material', 10, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=423)
  (424, 'REDUSER-BS-006', 'Reduser BS SCH 40', '6" x 2"', NULL, 'bh', 'Material', 6, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=424)
  (425, 'REDUSER-BS-007', 'Reduser BS SCH 40', '4" x 3"', NULL, 'bh', 'Material', 8, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=425)
  (426, 'REDUSER-BS-008', 'Reduser BS SCH 40', '4" x 2 1/2"', NULL, 'bh', 'Material', 14, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=426)
  (427, 'REDUSER-BS-009', 'Reduser BS SCH 40', '2 1/2" x 2"', NULL, 'bh', 'Material', 30, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=427)
  (428, 'REDUSER-BS-010', 'Reduser BS SCH 40', '2 1/2" x 1 1/2"', NULL, 'bh', 'Material', 20, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=428)
  (429, 'REDUSER-BS-011', 'Reduser BS SCH 40', '6" x 2 1/2"', NULL, 'bh', 'Material', 5, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=429)
  (430, 'ELBOW-BS-002', 'Elbow BS SCH 40', '6"', NULL, 'bh', 'Material', 15, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=430)
  (431, 'ELBOW-BS-003', 'Elbow BS SCH 40', '4"', NULL, 'bh', 'Material', 20, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=431)
  (432, 'ELBOW-BS-004', 'Elbow BS SCH 40', '3"', NULL, 'bh', 'Material', 22, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=432)
  (433, 'ELBOW-BS-005', 'Elbow BS SCH 40', '2 1/2"', NULL, 'bh', 'Material', 38, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=433)
  (434, 'TEE-BS-018', 'Tee BS Las SCH 40', '6"', NULL, 'bh', 'Material', 6, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=434)
  (435, 'TEE-BS-019', 'Tee BS Las SCH 40', '6" x 4"', NULL, 'bh', 'Material', 5, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=435)
  (436, 'TEE-BS-020', 'Tee BS Las SCH 40', '6" x 3"', NULL, 'bh', 'Material', 6, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=436)
  (437, 'TEE-BS-021', 'Tee BS Las SCH 40', '4"', NULL, 'bh', 'Material', 10, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=437)
  (438, 'TEE-BS-022', 'Tee BS Las SCH 40', '4" x 3"', NULL, 'bh', 'Material', 5, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=438)
  (439, 'TEE-BS-023', 'Tee BS Las SCH 40', '4" x 2 1/2"', NULL, 'bh', 'Material', 10, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=439)
  (440, 'TEE-BS-024', 'Tee BS Las SCH 40', '3"', NULL, 'bh', 'Material', 5, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=440)
  (441, 'TEE-BS-025', 'Tee BS Las SCH 40', '3" x 2 1/2"', NULL, 'bh', 'Material', 5, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=441)
  (442, 'TEE-BS-026', 'Tee BS Las SCH 40', '2 1/2"', NULL, 'bh', 'Material', 11, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=442)
  (443, 'TEE-BS-027', 'Tee BS Las SCH 40', '2 1/2" x 2"', NULL, 'bh', 'Material', 10, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=443)
  (444, 'ELBOW-BS-006', 'Elbow BS Drat Medium', '2"', NULL, 'bh', 'Material', 25, '2026-12-03', 'Merk: TSP'), -- SJ 5 (sj.id=444)
  (445, 'ELBOW-BS-007', 'Elbow BS Drat Medium', '1 1/2"', NULL, 'bh', 'Material', 30, '2026-12-03', 'Merk: TSP'), -- SJ 5 (sj.id=445)
  (446, 'ELBOW-BS-008', 'Elbow BS Drat Medium', '1 1/4"', NULL, 'bh', 'Material', 35, '2026-12-03', 'Merk: TSP'), -- SJ 5 (sj.id=446)
  (447, 'ELBOW-BS-001', 'Elbow BS Drat Medium', '1"', NULL, 'bh', 'Material', 164, '2026-12-03', 'Merk: TSP'), -- SJ 5 (sj.id=447)
  (448, 'TEE-BS-028', 'Tee BS Drat Medium', '2"', NULL, 'bh', 'Material', 20, '2026-12-03', 'Merk: TSP'), -- SJ 5 (sj.id=448)
  (449, 'TEE-BS-029', 'Tee BS Drat Medium', '2" x 1 1/2"', NULL, 'bh', 'Material', 25, '2026-12-03', 'Merk: TSP'), -- SJ 5 (sj.id=449)
  (450, 'TEE-BS-030', 'Tee BS Drat Medium', '2" x 1 1/4"', NULL, 'bh', 'Material', 20, '2026-12-03', 'Merk: TSP'), -- SJ 5 (sj.id=450)
  (451, 'TEE-BS-031', 'Tee BS Drat Medium', '2" x 1"', NULL, 'bh', 'Material', 15, '2026-12-03', 'Merk: TSP'), -- SJ 5 (sj.id=451)
  (452, 'TEE-BS-032', 'Tee BS Drat Medium', '1 1/2"', NULL, 'bh', 'Material', 10, '2026-12-03', 'Merk: TSP'), -- SJ 5 (sj.id=452)
  (453, 'TEE-BS-033', 'Tee BS Drat Medium', '1 1/2" x 1"', NULL, 'bh', 'Material', 20, '2026-12-03', 'Merk: TSP'), -- SJ 5 (sj.id=453)
  (454, 'TEE-BS-034', 'Tee BS Drat Medium', '1 1/2" x 1 1/4"', NULL, 'bh', 'Material', 4, '2026-12-03', 'Merk: TSP'), -- SJ 5 (sj.id=454)
  (455, 'TEE-BS-035', 'Tee BS Drat Medium', '1 1/4" x 1"', NULL, 'bh', 'Material', 20, '2026-12-03', 'Merk: TSP'), -- SJ 5 (sj.id=455)
  (456, 'TEE-BS-036', 'Tee BS Drat Medium', '1 1/4"', NULL, 'bh', 'Material', 30, '2026-12-03', 'Merk: TSP'), -- SJ 5 (sj.id=456)
  (457, 'TEE-BS-014', 'Tee BS Drat Medium', '1"', NULL, 'bh', 'Material', 50, '2026-12-03', 'Merk: TSP'), -- SJ 5 (sj.id=457)
  (458, 'REDUSER-BS-012', 'Reduser BS Drat Medium', '2" x 1 1/2"', NULL, 'bh', 'Material', 10, '2026-12-03', 'Merk: TSP'), -- SJ 5 (sj.id=458)
  (459, 'REDUSER-BS-013', 'Reduser BS Drat Medium', '2" x 1 1/4"', NULL, 'bh', 'Material', 18, '2026-12-03', 'Merk: TSP'), -- SJ 5 (sj.id=459)
  (460, 'REDUSER-BS-014', 'Reduser BS Drat Medium', '2" x 1"', NULL, 'bh', 'Material', 10, '2026-12-03', 'Merk: TSP'), -- SJ 5 (sj.id=460)
  (461, 'REDUSER-BS-015', 'Reduser BS Drat Medium', '1 1/2" x 1 1/4"', NULL, 'bh', 'Material', 29, '2026-12-03', 'Merk: TSP'), -- SJ 5 (sj.id=461)
  (462, 'REDUSER-BS-016', 'Reduser BS Drat Medium', '1 1/2" x 1"', NULL, 'bh', 'Material', 15, '2026-12-03', 'Merk: TSP'), -- SJ 5 (sj.id=462)
  (463, 'REDUSER-BS-017', 'Reduser BS Drat Medium', '1 1/4" x 1"', NULL, 'bh', 'Material', 55, '2026-12-03', 'Merk: TSP'), -- SJ 5 (sj.id=463)
  (464, 'REDUSER-BS-018', 'Reduser BS Drat Medium', '1" x 3/4"', NULL, 'bh', 'Material', 146, '2026-12-03', 'Merk: TSP'), -- SJ 5 (sj.id=464)
  (465, 'BHUSING-BS-002', 'Bhusing BS Drat Medium', '1" x 3/4"', NULL, 'bh', 'Material', 146, '2026-12-03', 'Merk: TSP'), -- SJ 5 (sj.id=465)
  (466, 'DOP-BS-001', 'Dop BS Drat Medium', '2"', NULL, 'bh', 'Material', 8, '2026-12-03', 'Merk: TSP'), -- SJ 5 (sj.id=466)
  (467, 'DOP-BS-002', 'Dop BS Drat Medium', '1 1/2"', NULL, 'bh', 'Material', 8, '2026-12-03', 'Merk: TSP'), -- SJ 5 (sj.id=467)
  (468, 'WATER-MUR-004', 'Water Mur BS Medium Drat', '1"', NULL, 'bh', 'Material', 10, '2026-12-03', 'Merk: TSP'), -- SJ 5 (sj.id=468)
  (469, 'DOBEL-NAPPLE-001', 'Dobel Napple BS Drat Medium', '1"', NULL, 'bh', 'Material', 30, '2026-12-03', 'Merk: TSP'), -- SJ 5 (sj.id=469)
  (470, 'ELBOW-BS-009', 'Elbow BS Las SCH 40', '6"', NULL, 'bh', 'Material', 14, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=470)
  (471, 'ELBOW-BS-010', 'Elbow BS Las SCH 40', '4"', NULL, 'bh', 'Material', 26, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=471)
  (472, 'ELBOW-BS-011', 'Elbow BS Las SCH 40', '2 1/2"', NULL, 'bh', 'Material', 28, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=472)
  (473, 'TEE-BS-018', 'Tee BS Las SCH 40', '6"', NULL, 'bh', 'Material', 8, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=473)
  (474, 'TEE-BS-019', 'Tee BS Las SCH 40', '6" x 4"', NULL, 'bh', 'Material', 6, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=474)
  (475, 'TEE-BS-037', 'Tee BS Las SCH 40', '6" x 2 1/2"', NULL, 'bh', 'Material', 7, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=475)
  (476, 'TEE-BS-021', 'Tee BS Las SCH 40', '4"', NULL, 'bh', 'Material', 6, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=476)
  (477, 'TEE-BS-023', 'Tee BS Las SCH 40', '4" x 2 1/2"', NULL, 'bh', 'Material', 6, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=477)
  (478, 'TEE-BS-027', 'Tee BS Las SCH 40', '2 1/2" x 2"', NULL, 'bh', 'Material', 4, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=478)
  (479, 'TEE-BS-038', 'Tee BS Las Medium', '2 1/2" x 1 1/2"', NULL, 'bh', 'Material', 12, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=479)
  (480, 'TEE-BS-039', 'Tee BS Las Medium', '2 1/2" x 1 1/4"', NULL, 'bh', 'Material', 22, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=480)
  (481, 'TEE-BS-040', 'Tee BS Las Medium', '2 1/2" x 1"', NULL, 'bh', 'Material', 29, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=481)
  (482, 'REDUSER-BS-019', 'Reduser BS Las SC40', '6" x 4"', NULL, 'bh', 'Material', 6, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=482)
  (483, 'REDUSER-BS-020', 'Reduser BS Las SC40', '4" x 2 1/2"', NULL, 'bh', 'Material', 10, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=483)
  (484, 'REDUSER-BS-021', 'Reduser BS Las SC40', '2 1/2" x 1 1/2"', NULL, 'bh', 'Material', 10, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=484)
  (485, 'TEE-BS-018', 'Tee BS Las SCH 40', '6"', NULL, 'bh', 'Material', 7, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=485)
  (486, 'TEE-BS-019', 'Tee BS Las SCH 40', '6" x 4"', NULL, 'bh', 'Material', 6, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=486)
  (487, 'TEE-BS-021', 'Tee BS Las SCH 40', '4"', NULL, 'bh', 'Material', 9, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=487)
  (488, 'TEE-BS-023', 'Tee BS Las SCH 40', '4" x 2 1/2"', NULL, 'bh', 'Material', 8, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=488)
  (489, 'REDUSER-BS-019', 'Reduser BS Las SC40', '6" x 4"', NULL, 'bh', 'Material', 5, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=489)
  (490, 'REDUSER-BS-020', 'Reduser BS Las SC40', '4" x 2 1/2"', NULL, 'bh', 'Material', 6, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=490)
  (491, 'ELBOW-BS-009', 'Elbow BS Las SCH 40', '6"', NULL, 'bh', 'Material', 30, '2026-12-03', 'Merk: Ricon'), -- SJ 5 (sj.id=491)
  (492, 'ELBOW-BS-011', 'Elbow BS Las SCH 40', '2 1/2"', NULL, 'bh', 'Material', 9, '2026-12-03', NULL), -- SJ 5 (sj.id=492)
  (493, 'ELBOW-BS-010', 'Elbow BS Las SCH 40', '4"', NULL, 'bh', 'Material', 23, '2026-12-03', NULL), -- SJ 5 (sj.id=493)
  (494, 'SKUN-KABEL-001', 'Skun Kabel Allmunium DL', '300mm', NULL, 'bh', 'Material', 76, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=494)
  (495, 'SKUN-KABEL-002', 'Skun Kabel Allmunium DL', '185mm', NULL, 'bh', 'Material', 12, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=495)
  (496, 'SKUN-KABEL-003', 'Skun Kabel Allmunium DL', '150mm', NULL, 'bh', 'Material', 36, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=496)
  (497, 'SKUN-KABEL-004', 'Skun Kabel Allmunium DL', '120mm', NULL, 'bh', 'Material', 28, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=497)
  (498, 'SKUN-KABEL-005', 'Skun Kabel Allmunium DL', '70mm', NULL, 'bh', 'Material', 14, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=498)
  (499, 'SKUN-KABEL-006', 'Skun Kabel Allmunium DL', '95mm', NULL, 'bh', 'Material', 6, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=499)
  (500, 'SKUN-TEMBAGA-001', 'Skun Tembaga SC', '50mm', NULL, 'bh', 'Material', 12, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=500)
  (501, 'SKUN-TEMBAGA-002', 'Skun Tembaga SC', '25mm', NULL, 'bh', 'Material', 38, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=501)
  (502, 'SKUN-TEMBAGA-003', 'Skun Tembaga SC', '16mm', NULL, 'bh', 'Material', 50, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=502)
  (503, 'SKUN-TEMBAGA-004', 'Skun Tembaga SC', '10mm', NULL, 'bh', 'Material', 102, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=503)
  (504, 'SKUN-TEMBAGA-005', 'Skun Tembaga SC', '6mm', NULL, 'bh', 'Material', 60, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=504)
  (505, 'VINIL-SKUN-001', 'Vinil Skun Warna Merah', '300mm', NULL, 'bh', 'Material', 20, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=505)
  (506, 'VINIL-SKUN-002', 'Vinil Skun Warna Hitam', '300mm', NULL, 'bh', 'Material', 20, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=506)
  (507, 'VINIL-SKUN-003', 'Vinil Skun Warna Kuning', '300mm', NULL, 'bh', 'Material', 20, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=507)
  (508, 'VINIL-SKUN-004', 'Vinil Skun Warna Biru', '300mm', NULL, 'bh', 'Material', 20, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=508)
  (509, 'VINIL-SKUN-005', 'Vinil Skun Warna Merah', '185mm', NULL, 'bh', 'Material', 5, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=509)
  (510, 'VINIL-SKUN-006', 'Vinil Skun Warna Hitam', '185mm', NULL, 'bh', 'Material', 5, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=510)
  (511, 'VINIL-SKUN-007', 'Vinil Skun Warna Kuning', '185mm', NULL, 'bh', 'Material', 5, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=511)
  (512, 'VINIL-SKUN-008', 'Vinil Skun Warna Biru', '185mm', NULL, 'bh', 'Material', 5, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=512)
  (513, 'VINIL-SKUN-009', 'Vinil Skun Warna Merah', '150mm', NULL, 'bh', 'Material', 10, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=513)
  (514, 'VINIL-SKUN-010', 'Vinil Skun Warna Hitam', '150mm', NULL, 'bh', 'Material', 10, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=514)
  (515, 'VINIL-SKUN-011', 'Vinil Skun Warna Kuning', '150mm', NULL, 'bh', 'Material', 10, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=515)
  (516, 'VINIL-SKUN-012', 'Vinil Skun Warna Biru', '150mm', NULL, 'bh', 'Material', 10, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=516)
  (517, 'VINIL-SKUN-013', 'Vinil Skun Warna Merah', '120mm', NULL, 'bh', 'Material', 8, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=517)
  (518, 'VINIL-SKUN-014', 'Vinil Skun Warna Hitam', '120mm', NULL, 'bh', 'Material', 8, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=518)
  (519, 'VINIL-SKUN-015', 'Vinil Skun Warna Kuning', '120mm', NULL, 'bh', 'Material', 8, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=519)
  (520, 'VINIL-SKUN-016', 'Vinil Skun Warna Biru', '120mm', NULL, 'bh', 'Material', 8, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=520)
  (521, 'SKUN-WARNA-001', 'Skun Warna Hijau', '95mm', NULL, 'bh', 'Material', 6, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=521)
  (522, 'VINIL-SKUN-017', 'Vinil Skun Warna Merah', '70mm', NULL, 'bh', 'Material', 5, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=522)
  (523, 'VINIL-SKUN-018', 'Vinil Skun Warna Hitam', '70mm', NULL, 'bh', 'Material', 5, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=523)
  (524, 'VINIL-SKUN-019', 'Vinil Skun Warna Kuning', '70mm', NULL, 'bh', 'Material', 5, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=524)
  (525, 'VINIL-SKUN-020', 'Vinil Skun Warna Biru', '70mm', NULL, 'bh', 'Material', 5, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=525)
  (526, 'SKUN-WARNA-002', 'Skun Warna Hijau', '70mm', NULL, 'bh', 'Material', 5, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=526)
  (527, 'VINIL-SKUN-021', 'Vinil Skun Warna Merah', '50mm', NULL, 'bh', 'Material', 5, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=527)
  (528, 'VINIL-SKUN-022', 'Vinil Skun Warna Hitam', '50mm', NULL, 'bh', 'Material', 5, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=528)
  (529, 'VINIL-SKUN-023', 'Vinil Skun Warna Kuning', '50mm', NULL, 'bh', 'Material', 5, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=529)
  (530, 'VINIL-SKUN-024', 'Vinil Skun Warna Biru', '50mm', NULL, 'bh', 'Material', 5, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=530)
  (531, 'VINIL-SKUN-025', 'Vinil Skun Warna Merah', '25mm', NULL, 'bh', 'Material', 11, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=531)
  (532, 'VINIL-SKUN-026', 'Vinil Skun Warna Hitam', '25mm', NULL, 'bh', 'Material', 11, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=532)
  (533, 'VINIL-SKUN-027', 'Vinil Skun Warna Kuning', '25mm', NULL, 'bh', 'Material', 11, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=533)
  (534, 'VINIL-SKUN-028', 'Vinil Skun Warna Biru', '25mm', NULL, 'bh', 'Material', 11, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=534)
  (535, 'VINIL-SKUN-029', 'Vinil Skun Warna Merah', '16mm', NULL, 'bh', 'Material', 14, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=535)
  (536, 'VINIL-SKUN-030', 'Vinil Skun Warna Hitam', '16mm', NULL, 'bh', 'Material', 14, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=536)
  (537, 'VINIL-SKUN-031', 'Vinil Skun Warna Kuning', '16mm', NULL, 'bh', 'Material', 14, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=537)
  (538, 'VINIL-SKUN-032', 'Vinil Skun Warna Biru', '16mm', NULL, 'bh', 'Material', 14, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=538)
  (539, 'SKUN-WARNA-003', 'Skun Warna Hijau', '16mm', NULL, 'bh', 'Material', 14, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=539)
  (540, 'VINIL-SKUN-033', 'Vinil Skun Warna Merah', '10mm', NULL, 'bh', 'Material', 27, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=540)
  (541, 'VINIL-SKUN-034', 'Vinil Skun Warna Hitam', '10mm', NULL, 'bh', 'Material', 27, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=541)
  (542, 'VINIL-SKUN-035', 'Vinil Skun Warna Kuning', '10mm', NULL, 'bh', 'Material', 27, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=542)
  (543, 'VINIL-SKUN-036', 'Vinil Skun Warna Biru', '10mm', NULL, 'bh', 'Material', 27, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=543)
  (544, 'SKUN-WARNA-004', 'Skun Warna Hijau', '10mm', NULL, 'bh', 'Material', 27, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=544)
  (545, 'VINIL-SKUN-037', 'Vinil Skun Warna Merah', '6mm', NULL, 'bh', 'Material', 16, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=545)
  (546, 'VINIL-SKUN-038', 'Vinil Skun Warna Hitam', '6mm', NULL, 'bh', 'Material', 16, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=546)
  (547, 'VINIL-SKUN-039', 'Vinil Skun Warna Kuning', '6mm', NULL, 'bh', 'Material', 16, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=547)
  (548, 'VINIL-SKUN-040', 'Vinil Skun Warna Biru', '6mm', NULL, 'bh', 'Material', 16, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=548)
  (549, 'SKUN-WARNA-005', 'Skun Warna Hijau', '6mm', NULL, 'bh', 'Material', 16, '2026-12-03', 'Merk: Lokal'), -- SJ 5 (sj.id=549)
  (550, 'BESI-UNP-003', 'Besi UNP', '50mm', NULL, 'btg', 'Material', 50, '2026-12-03', 'Merk: Lokal - Baru Terkirim Sebagian'), -- SJ 5 (sj.id=550)
  (551, 'BESI-UNP-005', 'Besi UNP', '10mm', NULL, 'btg', 'Material', 30, '2026-12-03', 'Merk: Lokal - Baru Terkirim Sebagian'), -- SJ 5 (sj.id=551)
  (552, 'BESI-SIKU-002', 'Besi Siku', '40mm', NULL, 'btg', 'Material', 60, '2026-12-03', 'Merk: Lokal - Baru Terkirim Sebagian'), -- SJ 5 (sj.id=552)
  (553, 'BESI-SIKU-001', 'Besi Siku', '50mm', NULL, 'btg', 'Material', 30, '2026-12-03', 'Merk: Lokal - Baru Terkirim Sebagian'), -- SJ 5 (sj.id=553)
  (554, 'CHECK-VALVE-001', 'Check Valve', '4in', NULL, 'bh', 'Material', 1, '2026-12-03', 'Merk: Yuta'), -- SJ 5 (sj.id=554)
  (555, 'GATE-VALVE-005', 'Gate Valve', '4in', NULL, 'bh', 'Material', 7, '2026-12-03', 'Merk: Yuta'); -- SJ 5 (sj.id=555)

SELECT setval(pg_get_serial_sequence('public.barang_masuk', 'id'), COALESCE((SELECT MAX(id) FROM public.barang_masuk), 1), true);

-- ----------------------------------------------------------------------------
-- BAGIAN 6: UPDATE kode_barang PADA public.surat_jalan (353 baris: SJ 3, 4, 5)
-- ----------------------------------------------------------------------------
UPDATE public.surat_jalan SET kode_barang = 'LEM-001' WHERE id = 203;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-PVC-001' WHERE id = 204;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-PVC-002' WHERE id = 205;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-PVC-003' WHERE id = 206;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-PVC-004' WHERE id = 207;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-PVC-005' WHERE id = 208;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-PVC-006' WHERE id = 209;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-PVC-007' WHERE id = 210;
UPDATE public.surat_jalan SET kode_barang = 'TEE-PVC-012' WHERE id = 211;
UPDATE public.surat_jalan SET kode_barang = 'TEE-PVC-013' WHERE id = 212;
UPDATE public.surat_jalan SET kode_barang = 'TEE-PVC-014' WHERE id = 213;
UPDATE public.surat_jalan SET kode_barang = 'TEE-PVC-015' WHERE id = 214;
UPDATE public.surat_jalan SET kode_barang = 'TY-PVC-001' WHERE id = 215;
UPDATE public.surat_jalan SET kode_barang = 'TY-PVC-002' WHERE id = 216;
UPDATE public.surat_jalan SET kode_barang = 'REDUSER-PVC-001' WHERE id = 217;
UPDATE public.surat_jalan SET kode_barang = 'REDUSER-PVC-002' WHERE id = 218;
UPDATE public.surat_jalan SET kode_barang = 'REDUSER-PVC-003' WHERE id = 219;
UPDATE public.surat_jalan SET kode_barang = 'SOCK-PVC-001' WHERE id = 220;
UPDATE public.surat_jalan SET kode_barang = 'SOCK-PVC-002' WHERE id = 221;
UPDATE public.surat_jalan SET kode_barang = 'COPPER-ROD-002' WHERE id = 222;
UPDATE public.surat_jalan SET kode_barang = 'SOCK-COPPER-001' WHERE id = 223;
UPDATE public.surat_jalan SET kode_barang = 'KLEM-COPER-001' WHERE id = 224;
UPDATE public.surat_jalan SET kode_barang = 'KABEL-DATA-001' WHERE id = 225;
UPDATE public.surat_jalan SET kode_barang = 'ISOLASI-PIPA-012' WHERE id = 226;
UPDATE public.surat_jalan SET kode_barang = 'ISOLASI-PIPA-013' WHERE id = 227;
UPDATE public.surat_jalan SET kode_barang = 'ISOLASI-PIPA-014' WHERE id = 228;
UPDATE public.surat_jalan SET kode_barang = 'ISOLASI-PIPA-015' WHERE id = 229;
UPDATE public.surat_jalan SET kode_barang = 'PRESSURE-GAUGE-002' WHERE id = 230;
UPDATE public.surat_jalan SET kode_barang = 'GATE-VALVE-001' WHERE id = 231;
UPDATE public.surat_jalan SET kode_barang = 'GATE-VALVE-002' WHERE id = 232;
UPDATE public.surat_jalan SET kode_barang = 'KABEL-ITC-001' WHERE id = 233;
UPDATE public.surat_jalan SET kode_barang = 'KLEM-GANTUNG-003' WHERE id = 234;
UPDATE public.surat_jalan SET kode_barang = 'KLEM-GANTUNG-003' WHERE id = 235;
UPDATE public.surat_jalan SET kode_barang = 'DYNASET-002' WHERE id = 236;
UPDATE public.surat_jalan SET kode_barang = 'DYNASET-002' WHERE id = 237;
UPDATE public.surat_jalan SET kode_barang = 'SELANG-AIR-002' WHERE id = 238;
UPDATE public.surat_jalan SET kode_barang = 'METERAN-ROLL-002' WHERE id = 239;
UPDATE public.surat_jalan SET kode_barang = 'TANG-CRAMPING-001' WHERE id = 240;
UPDATE public.surat_jalan SET kode_barang = 'STANG-003' WHERE id = 241;
UPDATE public.surat_jalan SET kode_barang = 'MATA-GERINDA-002' WHERE id = 242;
UPDATE public.surat_jalan SET kode_barang = 'CONNECTOR-001' WHERE id = 243;
UPDATE public.surat_jalan SET kode_barang = 'CONNECTOR-002' WHERE id = 244;
UPDATE public.surat_jalan SET kode_barang = 'CONNECTOR-003' WHERE id = 245;
UPDATE public.surat_jalan SET kode_barang = 'TRACK-PER-001' WHERE id = 246;
UPDATE public.surat_jalan SET kode_barang = 'MATA-GERINDA-001' WHERE id = 247;
UPDATE public.surat_jalan SET kode_barang = 'KACAMATA-SAFETY-001' WHERE id = 248;
UPDATE public.surat_jalan SET kode_barang = 'TANG-CRAMPING-002' WHERE id = 249;
UPDATE public.surat_jalan SET kode_barang = 'TEST-PUMP-001' WHERE id = 250;
UPDATE public.surat_jalan SET kode_barang = 'PIPA-BS-013' WHERE id = 251;
UPDATE public.surat_jalan SET kode_barang = 'PIPA-BS-014' WHERE id = 252;
UPDATE public.surat_jalan SET kode_barang = 'PIPA-BS-015' WHERE id = 253;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-MEDIUM-001' WHERE id = 254;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-MEDIUM-001' WHERE id = 255;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-MEDIUM-001' WHERE id = 256;
UPDATE public.surat_jalan SET kode_barang = 'PIPA-PVC-006' WHERE id = 257;
UPDATE public.surat_jalan SET kode_barang = 'PIPA-PVC-007' WHERE id = 258;
UPDATE public.surat_jalan SET kode_barang = 'PIPA-PVC-008' WHERE id = 259;
UPDATE public.surat_jalan SET kode_barang = 'PIPA-PVC-009' WHERE id = 260;
UPDATE public.surat_jalan SET kode_barang = 'PIPA-PVC-010' WHERE id = 261;
UPDATE public.surat_jalan SET kode_barang = 'TY-PVC-003' WHERE id = 262;
UPDATE public.surat_jalan SET kode_barang = 'Y-PVC-001' WHERE id = 263;
UPDATE public.surat_jalan SET kode_barang = 'Y-PVC-002' WHERE id = 264;
UPDATE public.surat_jalan SET kode_barang = 'Y-PVC-003' WHERE id = 265;
UPDATE public.surat_jalan SET kode_barang = 'Y-PVC-004' WHERE id = 266;
UPDATE public.surat_jalan SET kode_barang = 'Y-PVC-005' WHERE id = 267;
UPDATE public.surat_jalan SET kode_barang = 'Y-PVC-006' WHERE id = 268;
UPDATE public.surat_jalan SET kode_barang = 'REDUSER-PVC-004' WHERE id = 269;
UPDATE public.surat_jalan SET kode_barang = 'REDUSER-PVC-005' WHERE id = 270;
UPDATE public.surat_jalan SET kode_barang = 'REDUSER-PVC-006' WHERE id = 271;
UPDATE public.surat_jalan SET kode_barang = 'REDUSER-PVC-007' WHERE id = 272;
UPDATE public.surat_jalan SET kode_barang = 'REDUSER-PVC-008' WHERE id = 273;
UPDATE public.surat_jalan SET kode_barang = 'DOP-PVC-001' WHERE id = 274;
UPDATE public.surat_jalan SET kode_barang = 'SOCK-PVC-002' WHERE id = 275;
UPDATE public.surat_jalan SET kode_barang = 'SOCK-PVC-001' WHERE id = 276;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-PVC-008' WHERE id = 277;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-PVC-009' WHERE id = 278;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-PVC-010' WHERE id = 279;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-PVC-001' WHERE id = 280;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-PVC-002' WHERE id = 281;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-PVC-003' WHERE id = 282;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-PVC-004' WHERE id = 283;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-PVC-011' WHERE id = 284;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-PVC-012' WHERE id = 285;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-PVC-013' WHERE id = 286;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-PVC-014' WHERE id = 287;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-PVC-015' WHERE id = 288;
UPDATE public.surat_jalan SET kode_barang = 'TEE-PVC-014' WHERE id = 289;
UPDATE public.surat_jalan SET kode_barang = 'TEE-PVC-015' WHERE id = 290;
UPDATE public.surat_jalan SET kode_barang = 'TY-PVC-004' WHERE id = 291;
UPDATE public.surat_jalan SET kode_barang = 'TY-PVC-005' WHERE id = 292;
UPDATE public.surat_jalan SET kode_barang = 'TY-PVC-006' WHERE id = 293;
UPDATE public.surat_jalan SET kode_barang = 'TY-PVC-007' WHERE id = 294;
UPDATE public.surat_jalan SET kode_barang = 'TY-PVC-008' WHERE id = 295;
UPDATE public.surat_jalan SET kode_barang = 'TEE-PVC-016' WHERE id = 296;
UPDATE public.surat_jalan SET kode_barang = 'TEE-PVC-017' WHERE id = 297;
UPDATE public.surat_jalan SET kode_barang = 'TEE-PVC-018' WHERE id = 298;
UPDATE public.surat_jalan SET kode_barang = 'TEE-PVC-019' WHERE id = 299;
UPDATE public.surat_jalan SET kode_barang = 'REDUSER-PVC-009' WHERE id = 300;
UPDATE public.surat_jalan SET kode_barang = 'SEPATU-SAFETY-004' WHERE id = 301;
UPDATE public.surat_jalan SET kode_barang = 'SEPATU-SAFETY-005' WHERE id = 302;
UPDATE public.surat_jalan SET kode_barang = 'SEPATU-SAFETY-006' WHERE id = 303;
UPDATE public.surat_jalan SET kode_barang = 'SEPATU-BOOT-002' WHERE id = 304;
UPDATE public.surat_jalan SET kode_barang = 'SEPATU-BOOT-003' WHERE id = 305;
UPDATE public.surat_jalan SET kode_barang = 'DOUBLE-NAPPLE-001' WHERE id = 306;
UPDATE public.surat_jalan SET kode_barang = 'DOUBLE-NAPPLE-002' WHERE id = 307;
UPDATE public.surat_jalan SET kode_barang = 'BHUSING-BS-001' WHERE id = 308;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-014' WHERE id = 309;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-BS-001' WHERE id = 310;
UPDATE public.surat_jalan SET kode_barang = 'PLUG-BS-001' WHERE id = 311;
UPDATE public.surat_jalan SET kode_barang = 'PLUG-BS-002' WHERE id = 312;
UPDATE public.surat_jalan SET kode_barang = 'ANALIZER-002' WHERE id = 313;
UPDATE public.surat_jalan SET kode_barang = 'CHARGING-VALVE-002' WHERE id = 314;
UPDATE public.surat_jalan SET kode_barang = 'CUTTER-PIPA-002' WHERE id = 315;
UPDATE public.surat_jalan SET kode_barang = 'FLARING-PIPA-001' WHERE id = 316;
UPDATE public.surat_jalan SET kode_barang = 'MARGER-INSTALASI-001' WHERE id = 317;
UPDATE public.surat_jalan SET kode_barang = 'PENTIL-PIPA-002' WHERE id = 318;
UPDATE public.surat_jalan SET kode_barang = 'KLEM-CINCIN-002' WHERE id = 319;
UPDATE public.surat_jalan SET kode_barang = 'BENDING-002' WHERE id = 320;
UPDATE public.surat_jalan SET kode_barang = 'TANG-PRES-001' WHERE id = 321;
UPDATE public.surat_jalan SET kode_barang = 'TANG-AMPERE-002' WHERE id = 322;
UPDATE public.surat_jalan SET kode_barang = 'KUNCI-INGGRIS-004' WHERE id = 323;
UPDATE public.surat_jalan SET kode_barang = 'KUAS-CAT-003' WHERE id = 324;
UPDATE public.surat_jalan SET kode_barang = 'FACE-SHIELD-002' WHERE id = 325;
UPDATE public.surat_jalan SET kode_barang = 'KAWAT-LAS-002' WHERE id = 326;
UPDATE public.surat_jalan SET kode_barang = 'SIKU-MAGNET-001' WHERE id = 327;
UPDATE public.surat_jalan SET kode_barang = 'PER-BENDING-001' WHERE id = 328;
UPDATE public.surat_jalan SET kode_barang = 'WRAPPING-PIPA-001' WHERE id = 329;
UPDATE public.surat_jalan SET kode_barang = 'MESIN-VACUM-002' WHERE id = 330;
UPDATE public.surat_jalan SET kode_barang = 'KAWAT-LAS-008' WHERE id = 331;
UPDATE public.surat_jalan SET kode_barang = 'TANG-PRES-002' WHERE id = 332;
UPDATE public.surat_jalan SET kode_barang = 'AUTOMATIC-002' WHERE id = 333;
UPDATE public.surat_jalan SET kode_barang = 'SWING-CHECK-001' WHERE id = 334;
UPDATE public.surat_jalan SET kode_barang = 'AC-SPLIT-001' WHERE id = 335;
UPDATE public.surat_jalan SET kode_barang = 'INDOOR-001' WHERE id = 336;
UPDATE public.surat_jalan SET kode_barang = 'OUTDOOR-001' WHERE id = 337;
UPDATE public.surat_jalan SET kode_barang = 'PIPA-TEMBAGA-001' WHERE id = 338;
UPDATE public.surat_jalan SET kode_barang = 'BARANG-001' WHERE id = 339;
UPDATE public.surat_jalan SET kode_barang = 'KURSI-KANTOR-001' WHERE id = 340;
UPDATE public.surat_jalan SET kode_barang = 'SOCK-DRAT-001' WHERE id = 341;
UPDATE public.surat_jalan SET kode_barang = 'BALL-VALVE-004' WHERE id = 342;
UPDATE public.surat_jalan SET kode_barang = 'BALL-VALVE-005' WHERE id = 343;
UPDATE public.surat_jalan SET kode_barang = 'BALL-VALVE-006' WHERE id = 344;
UPDATE public.surat_jalan SET kode_barang = 'WATER-MUR-003' WHERE id = 345;
UPDATE public.surat_jalan SET kode_barang = 'PIPA-PPR-001' WHERE id = 346;
UPDATE public.surat_jalan SET kode_barang = 'PIPA-PPR-001' WHERE id = 347;
UPDATE public.surat_jalan SET kode_barang = 'PIPA-PPR-002' WHERE id = 348;
UPDATE public.surat_jalan SET kode_barang = 'TEE-PPR-001' WHERE id = 349;
UPDATE public.surat_jalan SET kode_barang = 'TEE-PPR-001' WHERE id = 350;
UPDATE public.surat_jalan SET kode_barang = 'SOCK-PPR-001' WHERE id = 351;
UPDATE public.surat_jalan SET kode_barang = 'SOCK-PPR-001' WHERE id = 352;
UPDATE public.surat_jalan SET kode_barang = 'SOCK-PPR-002' WHERE id = 353;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-PPR-001' WHERE id = 354;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-PPR-001' WHERE id = 355;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-PPR-002' WHERE id = 356;
UPDATE public.surat_jalan SET kode_barang = 'SOCK-DRAT-002' WHERE id = 357;
UPDATE public.surat_jalan SET kode_barang = 'SOCK-DRAT-002' WHERE id = 358;
UPDATE public.surat_jalan SET kode_barang = 'SOCK-DRAT-003' WHERE id = 359;
UPDATE public.surat_jalan SET kode_barang = 'SOCK-DRAT-004' WHERE id = 360;
UPDATE public.surat_jalan SET kode_barang = 'SOCK-DRAT-004' WHERE id = 361;
UPDATE public.surat_jalan SET kode_barang = 'SOCK-DRAT-005' WHERE id = 362;
UPDATE public.surat_jalan SET kode_barang = 'SOCK-DRAT-006' WHERE id = 363;
UPDATE public.surat_jalan SET kode_barang = 'SOCK-DRAT-007' WHERE id = 364;
UPDATE public.surat_jalan SET kode_barang = 'SOCK-DRAT-007' WHERE id = 365;
UPDATE public.surat_jalan SET kode_barang = 'SOCK-DRAT-008' WHERE id = 366;
UPDATE public.surat_jalan SET kode_barang = 'SOCK-DRAT-009' WHERE id = 367;
UPDATE public.surat_jalan SET kode_barang = 'SOCK-DRAT-009' WHERE id = 368;
UPDATE public.surat_jalan SET kode_barang = 'BESI-UNP-004' WHERE id = 369;
UPDATE public.surat_jalan SET kode_barang = 'BESI-UNP-001' WHERE id = 370;
UPDATE public.surat_jalan SET kode_barang = 'BESI-UNP-001' WHERE id = 371;
UPDATE public.surat_jalan SET kode_barang = 'BESI-UNP-003' WHERE id = 372;
UPDATE public.surat_jalan SET kode_barang = 'BESI-SIKU-003' WHERE id = 373;
UPDATE public.surat_jalan SET kode_barang = 'BESI-SIKU-003' WHERE id = 374;
UPDATE public.surat_jalan SET kode_barang = 'BESI-SIKU-004' WHERE id = 375;
UPDATE public.surat_jalan SET kode_barang = 'BESI-SIKU-004' WHERE id = 376;
UPDATE public.surat_jalan SET kode_barang = 'BESI-SIKU-005' WHERE id = 377;
UPDATE public.surat_jalan SET kode_barang = 'KLEM-GANTUNG-004' WHERE id = 378;
UPDATE public.surat_jalan SET kode_barang = 'KLEM-GANTUNG-005' WHERE id = 379;
UPDATE public.surat_jalan SET kode_barang = 'KLEM-GANTUNG-006' WHERE id = 380;
UPDATE public.surat_jalan SET kode_barang = 'KLEM-GANTUNG-007' WHERE id = 381;
UPDATE public.surat_jalan SET kode_barang = 'KLEM-GANTUNG-007' WHERE id = 382;
UPDATE public.surat_jalan SET kode_barang = 'KLEM-GANTUNG-008' WHERE id = 383;
UPDATE public.surat_jalan SET kode_barang = 'KLEM-GANTUNG-008' WHERE id = 384;
UPDATE public.surat_jalan SET kode_barang = 'KLEM-GANTUNG-009' WHERE id = 385;
UPDATE public.surat_jalan SET kode_barang = 'KLEM-GANTUNG-009' WHERE id = 386;
UPDATE public.surat_jalan SET kode_barang = 'KLEM-GANTUNG-010' WHERE id = 387;
UPDATE public.surat_jalan SET kode_barang = 'KLEM-GANTUNG-010' WHERE id = 388;
UPDATE public.surat_jalan SET kode_barang = 'DYNABOLT-002' WHERE id = 389;
UPDATE public.surat_jalan SET kode_barang = 'DYNABOLT-002' WHERE id = 390;
UPDATE public.surat_jalan SET kode_barang = 'DYNASET-003' WHERE id = 391;
UPDATE public.surat_jalan SET kode_barang = 'DYNABOLT-003' WHERE id = 392;
UPDATE public.surat_jalan SET kode_barang = 'DYNABOLT-004' WHERE id = 393;
UPDATE public.surat_jalan SET kode_barang = 'DYNABOLT-004' WHERE id = 394;
UPDATE public.surat_jalan SET kode_barang = 'DYNASET-004' WHERE id = 395;
UPDATE public.surat_jalan SET kode_barang = 'DYNASET-004' WHERE id = 396;
UPDATE public.surat_jalan SET kode_barang = 'AIR-VENT-001' WHERE id = 397;
UPDATE public.surat_jalan SET kode_barang = 'AIR-VENT-001' WHERE id = 398;
UPDATE public.surat_jalan SET kode_barang = 'GATE-VALVE-001' WHERE id = 399;
UPDATE public.surat_jalan SET kode_barang = 'CAT-ZINROMATE-001' WHERE id = 400;
UPDATE public.surat_jalan SET kode_barang = 'CAT-ZINROMATE-001' WHERE id = 401;
UPDATE public.surat_jalan SET kode_barang = 'CAT-WARNA-001' WHERE id = 402;
UPDATE public.surat_jalan SET kode_barang = 'CAT-WARNA-001' WHERE id = 403;
UPDATE public.surat_jalan SET kode_barang = 'THINNER-003' WHERE id = 404;
UPDATE public.surat_jalan SET kode_barang = 'KARET-002' WHERE id = 405;
UPDATE public.surat_jalan SET kode_barang = 'KARET-002' WHERE id = 406;
UPDATE public.surat_jalan SET kode_barang = 'GUNTING-PPR-001' WHERE id = 407;
UPDATE public.surat_jalan SET kode_barang = 'MUR-BAUT-001' WHERE id = 408;
UPDATE public.surat_jalan SET kode_barang = 'MUR-BAUT-001' WHERE id = 409;
UPDATE public.surat_jalan SET kode_barang = 'MUR-BAUT-002' WHERE id = 410;
UPDATE public.surat_jalan SET kode_barang = 'MUR-BAUT-002' WHERE id = 411;
UPDATE public.surat_jalan SET kode_barang = 'ELEMENT-PPR-001' WHERE id = 412;
UPDATE public.surat_jalan SET kode_barang = 'SENTER-LED-001' WHERE id = 413;
UPDATE public.surat_jalan SET kode_barang = 'SENTER-KEPALA-001' WHERE id = 414;
UPDATE public.surat_jalan SET kode_barang = 'LASER-LIGHT-001' WHERE id = 415;
UPDATE public.surat_jalan SET kode_barang = 'REGULATOR-GAS-001' WHERE id = 416;
UPDATE public.surat_jalan SET kode_barang = 'TEDUS-CAB-001' WHERE id = 417;
UPDATE public.surat_jalan SET kode_barang = 'TEDUS-CAB-001' WHERE id = 418;
UPDATE public.surat_jalan SET kode_barang = 'SOCK-CONDUIT-001' WHERE id = 419;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-015' WHERE id = 420;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-016' WHERE id = 421;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-017' WHERE id = 422;
UPDATE public.surat_jalan SET kode_barang = 'REDUSER-BS-005' WHERE id = 423;
UPDATE public.surat_jalan SET kode_barang = 'REDUSER-BS-006' WHERE id = 424;
UPDATE public.surat_jalan SET kode_barang = 'REDUSER-BS-007' WHERE id = 425;
UPDATE public.surat_jalan SET kode_barang = 'REDUSER-BS-008' WHERE id = 426;
UPDATE public.surat_jalan SET kode_barang = 'REDUSER-BS-009' WHERE id = 427;
UPDATE public.surat_jalan SET kode_barang = 'REDUSER-BS-010' WHERE id = 428;
UPDATE public.surat_jalan SET kode_barang = 'REDUSER-BS-011' WHERE id = 429;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-BS-002' WHERE id = 430;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-BS-003' WHERE id = 431;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-BS-004' WHERE id = 432;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-BS-005' WHERE id = 433;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-018' WHERE id = 434;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-019' WHERE id = 435;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-020' WHERE id = 436;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-021' WHERE id = 437;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-022' WHERE id = 438;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-023' WHERE id = 439;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-024' WHERE id = 440;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-025' WHERE id = 441;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-026' WHERE id = 442;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-027' WHERE id = 443;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-BS-006' WHERE id = 444;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-BS-007' WHERE id = 445;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-BS-008' WHERE id = 446;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-BS-001' WHERE id = 447;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-028' WHERE id = 448;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-029' WHERE id = 449;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-030' WHERE id = 450;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-031' WHERE id = 451;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-032' WHERE id = 452;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-033' WHERE id = 453;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-034' WHERE id = 454;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-035' WHERE id = 455;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-036' WHERE id = 456;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-014' WHERE id = 457;
UPDATE public.surat_jalan SET kode_barang = 'REDUSER-BS-012' WHERE id = 458;
UPDATE public.surat_jalan SET kode_barang = 'REDUSER-BS-013' WHERE id = 459;
UPDATE public.surat_jalan SET kode_barang = 'REDUSER-BS-014' WHERE id = 460;
UPDATE public.surat_jalan SET kode_barang = 'REDUSER-BS-015' WHERE id = 461;
UPDATE public.surat_jalan SET kode_barang = 'REDUSER-BS-016' WHERE id = 462;
UPDATE public.surat_jalan SET kode_barang = 'REDUSER-BS-017' WHERE id = 463;
UPDATE public.surat_jalan SET kode_barang = 'REDUSER-BS-018' WHERE id = 464;
UPDATE public.surat_jalan SET kode_barang = 'BHUSING-BS-002' WHERE id = 465;
UPDATE public.surat_jalan SET kode_barang = 'DOP-BS-001' WHERE id = 466;
UPDATE public.surat_jalan SET kode_barang = 'DOP-BS-002' WHERE id = 467;
UPDATE public.surat_jalan SET kode_barang = 'WATER-MUR-004' WHERE id = 468;
UPDATE public.surat_jalan SET kode_barang = 'DOBEL-NAPPLE-001' WHERE id = 469;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-BS-009' WHERE id = 470;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-BS-010' WHERE id = 471;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-BS-011' WHERE id = 472;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-018' WHERE id = 473;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-019' WHERE id = 474;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-037' WHERE id = 475;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-021' WHERE id = 476;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-023' WHERE id = 477;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-027' WHERE id = 478;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-038' WHERE id = 479;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-039' WHERE id = 480;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-040' WHERE id = 481;
UPDATE public.surat_jalan SET kode_barang = 'REDUSER-BS-019' WHERE id = 482;
UPDATE public.surat_jalan SET kode_barang = 'REDUSER-BS-020' WHERE id = 483;
UPDATE public.surat_jalan SET kode_barang = 'REDUSER-BS-021' WHERE id = 484;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-018' WHERE id = 485;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-019' WHERE id = 486;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-021' WHERE id = 487;
UPDATE public.surat_jalan SET kode_barang = 'TEE-BS-023' WHERE id = 488;
UPDATE public.surat_jalan SET kode_barang = 'REDUSER-BS-019' WHERE id = 489;
UPDATE public.surat_jalan SET kode_barang = 'REDUSER-BS-020' WHERE id = 490;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-BS-009' WHERE id = 491;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-BS-011' WHERE id = 492;
UPDATE public.surat_jalan SET kode_barang = 'ELBOW-BS-010' WHERE id = 493;
UPDATE public.surat_jalan SET kode_barang = 'SKUN-KABEL-001' WHERE id = 494;
UPDATE public.surat_jalan SET kode_barang = 'SKUN-KABEL-002' WHERE id = 495;
UPDATE public.surat_jalan SET kode_barang = 'SKUN-KABEL-003' WHERE id = 496;
UPDATE public.surat_jalan SET kode_barang = 'SKUN-KABEL-004' WHERE id = 497;
UPDATE public.surat_jalan SET kode_barang = 'SKUN-KABEL-005' WHERE id = 498;
UPDATE public.surat_jalan SET kode_barang = 'SKUN-KABEL-006' WHERE id = 499;
UPDATE public.surat_jalan SET kode_barang = 'SKUN-TEMBAGA-001' WHERE id = 500;
UPDATE public.surat_jalan SET kode_barang = 'SKUN-TEMBAGA-002' WHERE id = 501;
UPDATE public.surat_jalan SET kode_barang = 'SKUN-TEMBAGA-003' WHERE id = 502;
UPDATE public.surat_jalan SET kode_barang = 'SKUN-TEMBAGA-004' WHERE id = 503;
UPDATE public.surat_jalan SET kode_barang = 'SKUN-TEMBAGA-005' WHERE id = 504;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-001' WHERE id = 505;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-002' WHERE id = 506;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-003' WHERE id = 507;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-004' WHERE id = 508;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-005' WHERE id = 509;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-006' WHERE id = 510;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-007' WHERE id = 511;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-008' WHERE id = 512;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-009' WHERE id = 513;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-010' WHERE id = 514;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-011' WHERE id = 515;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-012' WHERE id = 516;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-013' WHERE id = 517;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-014' WHERE id = 518;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-015' WHERE id = 519;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-016' WHERE id = 520;
UPDATE public.surat_jalan SET kode_barang = 'SKUN-WARNA-001' WHERE id = 521;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-017' WHERE id = 522;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-018' WHERE id = 523;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-019' WHERE id = 524;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-020' WHERE id = 525;
UPDATE public.surat_jalan SET kode_barang = 'SKUN-WARNA-002' WHERE id = 526;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-021' WHERE id = 527;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-022' WHERE id = 528;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-023' WHERE id = 529;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-024' WHERE id = 530;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-025' WHERE id = 531;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-026' WHERE id = 532;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-027' WHERE id = 533;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-028' WHERE id = 534;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-029' WHERE id = 535;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-030' WHERE id = 536;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-031' WHERE id = 537;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-032' WHERE id = 538;
UPDATE public.surat_jalan SET kode_barang = 'SKUN-WARNA-003' WHERE id = 539;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-033' WHERE id = 540;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-034' WHERE id = 541;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-035' WHERE id = 542;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-036' WHERE id = 543;
UPDATE public.surat_jalan SET kode_barang = 'SKUN-WARNA-004' WHERE id = 544;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-037' WHERE id = 545;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-038' WHERE id = 546;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-039' WHERE id = 547;
UPDATE public.surat_jalan SET kode_barang = 'VINIL-SKUN-040' WHERE id = 548;
UPDATE public.surat_jalan SET kode_barang = 'SKUN-WARNA-005' WHERE id = 549;
UPDATE public.surat_jalan SET kode_barang = 'BESI-UNP-003' WHERE id = 550;
UPDATE public.surat_jalan SET kode_barang = 'BESI-UNP-005' WHERE id = 551;
UPDATE public.surat_jalan SET kode_barang = 'BESI-SIKU-002' WHERE id = 552;
UPDATE public.surat_jalan SET kode_barang = 'BESI-SIKU-001' WHERE id = 553;
UPDATE public.surat_jalan SET kode_barang = 'CHECK-VALVE-001' WHERE id = 554;
UPDATE public.surat_jalan SET kode_barang = 'GATE-VALVE-005' WHERE id = 555;

COMMIT;
