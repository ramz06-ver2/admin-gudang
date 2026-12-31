# Pedoman Kategori SPB (Taksonomi `Monitoring Atiara`)

> **Sumber acuan utama**: Workbook `Monitoring_SPB_Atiara_Ubud_Bali_Update_281226#PIVOT.xlsx`, sheet **`Monitoring Atiara`**, kolom **`F` (`KATAGORI`)**, baris **4–279** (264 sel terisi).
> **Pengganti taksonomi lama**: Label lama `'Alat Bantu'` diganti menjadi **`'ALAT KERJA'`**, `'Equipment'` diganti menjadi **`'MATERIAL UTAMA'`**, dan seluruh nilai disesuaikan persis dengan 6 kategori huruf besar dari tabel pemilik proyek.
> **Terkait**: [`.ai/features/04-spb-monitoring-bq.md`](../features/04-spb-monitoring-bq.md) · Migrasi DB: [`supabase/migrations/20261231_update_spb_kategori_taxonomy.sql`](../../supabase/migrations/20261231_update_spb_kategori_taxonomy.sql) · Skrip Excel VBA: [`cjs/IsiKategoriSPB.bas`](../../cjs/IsiKategoriSPB.bas)

---

## 1. Enam Kategori Resmi (Ejaan Persis Tabel Excel)

Ejaan kolom di Excel adalah **`KATAGORI`**, dan nilai kategori **`ARMATURE`** memakai huruf **`E`** di akhir.

| Kategori | Definisi Singkat | Contoh Nyata dari `Monitoring Atiara` (Baris 4–279) | Jumlah di Contoh Excel |
|---|---|---|---|
| **`OFFICE`** | Kebutuhan kantor proyek/direksi keet, kendaraan operasional, dan box panel listrik sementara | SPB `1A`: `Printer`, `Laptop`, `Komputer / PC`, `Meja Kerja`, `Kursi Kerja / besi`, `Kursi Kerja / Plastik`, `AC Split Wall c/w Pipa Refrigerant`, `Mobil Operasional`. SPB `1B` #1: `Box Panel Listrik Temporary`. | 9 |
| **`ALAT KERJA`** | Alat kerja, APD/K3, listrik kerja sementara, scaffolding, perkakas tangan, mesin bor/gerinda/las, alat ukur/tes, serta bahan habis pakai kerja di contoh SPB `6` | SPB `1B` #2–14 (`MCB`, `Kabel NYM/NYMHY/Twisted`, `Conector kabel Twister`, `Stop Kontak/Saklar Outbow`, `Steker`, `Lampu TL8/Sorot LED`, `Kabel ties`), SPB `2` (`Apar`, `Helm Proyek`, `Sarung Tangan`, `Masker Medis`, `Sepatu Boot Safety`, `Kain Majun`, `Gembok`, `Rantai Kecil`, `Mesin Travo Las`, `Kedok Las`, `Kaca Las`, `Kawat Las`), SPB `3` (`Tangga Aluminium`, `Terpal Plastik`, `Merger Grounding Test`, `Multitester`, `Mesin Jack Hammer/Bor/Gerinda`, `Mata Bor/Gerinda`), SPB `6` (`Scaffolding`, `Catwalk`, `Roda Scaffolding`, `Kuas Cat`, `Roll Cat Minyak`, `Semen Grouting`, `Damdex`, kunci-kunci, tang, obeng), SPB `14` (`Laser Level`, `Mesin Coring`, `Mata coring`, `Mesin Las PVC`, `Kawat Las PVC`). | 70 |
| **`MATERIAL BANTU`** | Baja support/penggantung, mur/baut/pengencang, cat/thinner/wrapping, isolasi/lem/sealant/resin, serta perlengkapan gas las di SPB `7` | SPB `4` (`Besi UNP`, `Besi Siku`, `Plat Strip`, `Besi Longdrat`, `Mur Longdrat`), SPB `5` (`Clamp Omega Galvanis`, `U-bolt`, `Dynabolt`, `Dynaset`, `Sekrup Ruping`), SPB `6` (`Thinner Cat`, `Cat Zinkromate Primer`, `Wrapping Tape`), SPB `7` (`Isolasi Listrik/Kertas/Rubber`, `Lasdop`, `Sealtape`, `Lem PVC`, `Resin`, `Hardener`, `Benang Nilon`, `Tabung Oksigen + Isi`, `Tabung LPG`, `Selang Las double`, `Regulator laS ( Oxigent )`, `Stang Las Karbit Gloortorch`). Tambahan konsistensi DB: `Clamp copper rod`, `Regulator gas oxygen`, `skun`, `kabel ties` (non-`1B`), `alluminium foil`, `glasswool`, `freon ac`. | 43 |
| **`INSTALASI`** | Infrastruktur jalur permanen: pipa & fitting (PVC/BS/PPR/tembaga), conduit & aksesoris, kabel distribusi permanen, ducting, tray/ladder | SPB `8` (`PVC AW dia. 20–150`), SPB `9` (`ELBOW PVC 45/90`, `REDUCER PVC`, `SOK DRAT DALAM`), SPB `10` (`Pipa Conduit`, `Tee/Cross Doos`, `Shock/Clamp/Fleksibel conduit`, `Fisher`, `Stapping screw`, `Inbow doos`), SPB `11` (`PIPA BS sch 40/medium`), SPB `12` (`ELBOW/REDUCER/TEE BS Las/Drat`), SPB `13` & `15` (`Kabel NYM/NYMHY/NYA`). Tambahan DB: `ducting`, `fleksible round duct`, `seng bjls`, `copper rod`, `busbar grounding`, `flange`, `bushing`, `watermur`. | 77 |
| **`ARMATURE`** | Titik akhir/terminal, valve, hydrant, siamese, damper, flow switch, pressure gauge, photocell, RJ11/RJ45 | SPB `16` (`Main Drain kolam renang`, `GUtter Drain kolam renang`, `Fitting Inlet kolam renang`), SPB `17 #R1` (`Inlet fitting 40mm`, `Vacuum fitting suction 50mm`, `Gutter drain 80mm`), SPB `18 #R1` (`Inlet fitting`, `Vacuum fitting suction`). Tambahan DB: `ball/gate/check/butterfly/floating valve`, `air-v`, `BCV`, `MCV`, `water flow switch`, `outdoor/indoor hydrant box`, `pilar hydrant`, `siamese conection`, `spigot/ball joint damper`, `pressure gauge`, `photocell`, `obstruction lamp`, `RJ 11`, `RJ 45`. | 8 |
| **`MATERIAL UTAMA`** | Peralatan utama sistem: panel listrik, trafo, pompa, heat pump, filter, tangki, penangkal petir, paket kolam renang & aksesoris utamanya | SPB `16–19`: `Skimer kolam renang`, `Heat pump water to water`, `AR 20STP HX MT HEAT PUMP`, `Circulation pump`, `Pompa jet`, `Sand filter`, `Swim filter`, `sand silica`, `Chemical Pump/Tank`, `Lampu kolam renang`, `Trafo`, `ChemofloPlus`, `Waterco Slip Fit`, `Paramount SP5000`, `Gutten Drain 2" Astralpool`, `Bocx Control Panel Set:`, `75079RX Type C Astralpool`, `S900`, `Hydrostrom Plus 300`, `Hydrostar 400`, serta perlengkapan vakum kolam (`Flexible Vacuum Head Pro`, `Telescopic Handle`, `Vacum Hose`, `Leaf Rake Pro`, `Brush Vacum Head Pro`). Tambahan DB/Excel: `PUTR`, `PUTM`, `Transformator`, `CAPACITOR BANK`, panel `PL-/PP-/SDP-/PAC-/PC-P/P.OUTDOOR/P.OU`, `Diesel/Electric/Jockey Pump`, `Tangki solar`, `Tombak penangkal petir`. | 57 |

*(Total di contoh Excel baris 4–279: `9 + 70 + 43 + 77 + 8 + 57 = 264` baris terisi.)*

---

## 2. Catatan Inkonsistensi pada Contoh Excel (Baris 4–279) & Standarisasi

Saat mempelajari contoh Excel `Monitoring Atiara`, ditemukan beberapa item yang diberi label berbeda antar SPB atau dikosongkan. Berikut daftar lengkapnya dan keputusan standarisasi untuk database Supabase & skrip VBA:

1. **`Lem PVC`**:
   - Di Excel SPB `7` (baris 109) = `MATERIAL BANTU`, sedangkan di SPB `9` (baris 146) = `INSTALASI`.
   - **Standarisasi DB/VBA**: **`MATERIAL BANTU`** (selaras dengan kelompok perekat/isolasi/sealant/resin).
2. **`Elbow 90 PVC AW 1 1/4" Rucika`**:
   - Di Excel SPB `6` (baris 100) tertulis `MATERIAL BANTU`, padahal seluruh elbow/pipa PVC lain (SPB `8–9`) adalah `INSTALASI`.
   - **Standarisasi DB/VBA**: **`INSTALASI`**.
3. **`Main drain`, `Gutter drain`, `Inlet fitting`**:
   - Di Excel SPB `16–17` = `ARMATURE`, tetapi di SPB `17 #R1` (`Main drain+body 100`), SPB `18 #R1` (`Main drain`, `Gutter drain`), dan SPB `19 #R1` = `MATERIAL UTAMA`.
   - **Standarisasi DB/VBA**: **`ARMATURE`** untuk semua `main drain`, `gutter drain`, `inlet fitting`, dan `vacuum fitting suction` (kecuali `Gutten Drain 2" Astralpool` yang dibiarkan `MATERIAL UTAMA` bila mengikuti pola paket SPB `17`).
4. **`Skimer` / `Skimmer`**:
   - Di SPB `16–17` tertulis **`MATERIAL UTAMA`** → dipertahankan **`MATERIAL UTAMA`**.
5. **Perlengkapan Gas Las vs Mesin Las**:
   - Di SPB `7`: `Tabung Oksigen`, `Tabung LPG`, `Selang Las double`, `Regulator laS ( Oxigent )`, `Stang Las Karbit Gloortorch` = **`MATERIAL BANTU`**.
   - Di SPB `2`: `Mesin Travo Las`, `Kedok Las`, `Kaca Las`, `Kawat Las` = **`ALAT KERJA`**.
   - **Standarisasi DB/VBA**: Diikuti persis; `Regulator gas oxygen` (SPB `59#R2`, `67#R1`) ikut diseragamkan ke **`MATERIAL BANTU`** agar konsisten dengan `Regulator laS ( Oxigent )`.
6. **`Semen Grouting` & `Damdex`**:
   - Di Excel SPB `6` (baris 91–92) tertulis **`ALAT KERJA`** → dipertahankan **`ALAT KERJA`**.
7. **Peralatan Pembersih Kolam di SPB `19 #R1`**:
   - `Flexible Vacuum Head Pro`, `Telescopic Handle 8-16 ft`, `Waterco premium Vacum Hose`, `Leaf Rake Pro`, `Brush Vacum Head Pro` tertulis **`MATERIAL UTAMA`** di contoh Excel → dipertahankan **`MATERIAL UTAMA`**.
8. **`Box Panel Listrik Temporary` vs item SPB `1B` lainnya**:
   - Baris 12 (`Box Panel Listrik Temporary`) = **`OFFICE`**, baris 13–25 (`MCB`, `Kabel NYM/NYMHY/Twisted`, `Steker`, `Lampu`, `Kabel ties`, dll. di SPB `1B`) = **`ALAT KERJA`** → diikuti persis berdasarkan `NO SPB = 1B`.
9. **Baris Sub-komponen Panel yang Sengaja Dikosongkan**:
   - Pada SPB `17 #R1`, `18 #R1`, `19 #R1`, tepat di bawah `Bocx Control Panel Set:`, 6 baris komponen (`All Material Schneider`, `Timer`, `Kontaktor`/`Kontraktor`, `Overload`, `Box 50x70x20 Power Coating`, `Material Support`) **dikosongkan**.
   - **Standarisasi DB/VBA**: Dibiarkan **`NULL` / kosong** (tidak ditimpa).
10. **Baris Judul / Placeholder / Ambigu**:
    - `Pekerjaan sprinkler`, `Fitting fiting`, `material bantu` / `Material bantu`, `FC pompa solar` → dibiarkan **`NULL` / kosong** (di Excel diberi sorotan kuning muda untuk dicek manual bila perlu).
11. **Ejaan Header & Nilai**:
    - Kolom `F` di Excel bernama `KATAGORI` (bukan `KATEGORI`) dan kategori `ARMATURE` memakai akhiran `E`. Database memakai nama kolom `kategori` dengan nilai uppercase persis: `'OFFICE'`, `'ALAT KERJA'`, `'MATERIAL BANTU'`, `'INSTALASI'`, `'ARMATURE'`, `'MATERIAL UTAMA'`.

---

## 3. Cara Penggunaan Skrip VBA

Skrip tersedia di [`cjs/IsiKategoriSPB.bas`](../../cjs/IsiKategoriSPB.bas):
- Hanya mengisi sel **kosong** di kolom **`F` (`KATAGORI`)** pada sheet **`Monitoring Atiara`** (aman, tidak menimpa label yang sudah diisi manual).
- Mengingat konteks `NO SPB` terakhir (kolom `B`) untuk baris-baris yang sel `NO SPB`-nya di-merge / dikosongkan.
- Melewati baris sub-komponen panel (`All Material Schneider`, `Timer`, `Kontaktor`/`Kontraktor`, `Overload`, `Box 50x70x20 Power Coating`, `Material Support`).
- Baris yang tidak dikenali/ambigu (mis. `Pekerjaan sprinkler`, `Fitting fiting`, `Material bantu`) tetap dibiarkan kosong dan diberi warna latar **kuning muda** agar mudah direview manual.
- Di akhir eksekusi menampilkan `MsgBox` ringkasan jumlah baris yang terisi per kategori + jumlah baris yang dilewati untuk dicek.
