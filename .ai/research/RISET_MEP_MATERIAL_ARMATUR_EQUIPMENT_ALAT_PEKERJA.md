# Riset Klasifikasi MEP Proyek: Material vs Armatur vs Equipment, Kebutuhan Alat Kerja & Estimasi Pekerja (Berdasarkan Data BQ 9 Zona)

> **Sumber Data Proyek**: Seluruh **2.982 baris BQ** pada `cjs/add_pekerjaan/add_pekerjaan_*.json` (9 area bangunan: *Tamra, Royal Villa, Wellness, Pressuite, Vanna, Elevator, Site Plan, Genset, Arrival*) dengan total nilai tercatat **Rp 20.136.361.200** *(2.892 baris aktif `qty > 0`, 90 baris `qty = 0`)*.
> **Referensi Teknis**: Klasifikasi standar MEP Konstruksi Indonesia, **AHSP Permen PUPR No. 8 Tahun 2023** (Divisi 5 Mekanikal & Elektrikal, Divisi 6 Plambing, Divisi 9 Jaringan Pipa Luar Gedung), serta standar produktivitas lapangan MEP gedung/resort (Orang-Hari / OH, 8 jam/hari, 25 hari kerja/bulan).

---

## 1. Perbedaan Definisi di Dunia Proyek MEP: Material vs Armatur vs Equipment

Dalam proyek konstruksi (khususnya divisi **MEP — Mechanical, Electrical, Plumbing, & Electronics**), membedakan **Material**, **Armatur**, dan **Equipment** sangat penting untuk pengadaan (*procurement*), logistik gudang, jadwal pengiriman (*lead time*), alat angkat, hingga komposisi tukang:

| Aspek | **1. MATERIAL** *(Bahan / Infrastruktur Jalur)* | **2. ARMATUR** *(Fixture / Terminal Akhir / Accessories)* | **3. EQUIPMENT** *(Peralatan Utama / Mesin / Panel)* |
|---|---|---|---|
| **Peran di Sistem** | Jalur distribusi, bahan curah, & bahan bantu pembentuk jaringan | Titik akhir (*terminal*), penutup, pengatur aliran/keluaran, & perangkat lapangan kecil | Jantung penggerak, sumber daya, pemroses, atau panel pengendali utama sistem |
| **Skala & Bobot** | Dijual per panjang (`m`, `batang`, `roll`), luas (`m²`), atau curah (`pcs`/`fitting`) | Kecil–sedang; mudah diangkat & dipasang manual oleh 1–2 teknisi | Besar/berat; sering butuh *chain block*, *forklift*, atau *crane* saat *rigging* |
| **Tahap Pasang** | **Tahap Awal (*Rough-in / First Fix*)** — saat struktur & sebelum plafon ditutup | **Tahap Akhir (*Second Fix / Finishing*)** — setelah plafon/dinding rapi | **Tahap Ruang Mesin & Integrasi** — di *pump room*, *power house*, *shaft*, *plenum* |
| **Lead Time Beli** | Cepat–sedang (umumnya *ready stock* distributor) | Sedang (tergantung tipe interior/arsitektur & merk) | Panjang (*indent* / pabrikasi khusus berdasarkan perhitungan kapasitas kVA/GPM/BTUH) |
| **Pengujian** | *Hydrostatic pressure test* (pipa), *Megger/continuity* (kabel), *leak test* (ducting) | Uji nyala, fungsi buka-tutup, respon sensor (*smoke/heat tester*), & estetika | **FAT / SAT / Testing & Commissioning** ketat (beban aktual, *interlock*, SLO/Disnaker) |
| **Contoh Nyata di BQ Ini** | Pipa BSP Sch 40, PVC AW, Pipa Tembaga AC + Isolasi, Kabel NYFGBY/NYY/NYA/FRC/UTP/FO, Rak Kabel, Ducting PU/BJLS, Fire Stop, Rockwool | Downlight LED, Continuous LED, Saklar, Stop Kontak, Grille/Diffuser (`SAD`, `RAG`, `EAG`, `VD`), Sprinkler Head, IHB/OHB, APAR, Gate/Butterfly Valve, Smoke Detector, Speaker, CCTV, Outlet Data, Main/Gutter Drain, Tabung LPG | Genset 1.000 kVA, Panel Listrik (`PUTR`, `PUTM`, `SDP`, `PL`, `PP`, `PKG`), Unit AC (`Ceiling Duct`, `Wall Mounted`), Fan Ventilasi, Fire Pump (Jockey/Electric/Diesel), Pompa & Sand Filter Kolam, Weekly Tank 4.000 L, Lift & Dumbwaiter, MCP-FA, IPTV Headend, Amplifier |

> **Kategori ke-4 di BQ (Non-Barang)**: **Jasa Pemasangan Terpisah, Testing, Commissioning & Perizinan** — di BQ proyek ini, beberapa unit utama (AC, Lift, Dumbwaiter, Genset) dipecah menjadi baris `Pengadaan` dan baris `Instalasi/Pemasangan`, ditambah paket jasa `Testing & Commissioning`, `SLO`, `Izin Operasional`, `Izin DEPNAKER`, dan `Factory Visit`.

---

## 2. Hasil Pemetaan Seluruh 2.982 Baris BQ Proyek Ini

> **Catatan Audit Data BQ**:
> - **100% (2.982 dari 2.982 baris)** berhasil diklasifikasi (`0` baris tak terklasifikasi).
> - **Anomali Label di BQ**: 9 baris yang diberi label `PEKERJAAN PLUMBING` di Site Plan (Rp 541,38 juta) secara teknis adalah **Pemadam Kebakaran Outdoor** (`Siamese Connection`, `Pillar Hydrant`, `Outdoor Hydrant Box`, dan `Pipa BSP Sch 40 dia. 100–150 mm`). Dalam analisa teknis di bawah, 9 baris ini tetap dicatat secara transparan.
> - **Nilai Rp 0 di BQ**: Beberapa item seperti `Pengadaan Unit AC`, seluruh `Lift / Elevator` (6 Passenger/Service/Panoramic Lift + 1 Dumbwaiter), dan `Unit Genset 1.000 kVA` bernilai `Rp 0` di file BQ ini (kemungkinan *owner-supplied* atau harga terpisah), namun **beban kerja pemasangannya (OH) tetap dihitung** pada baris `Instalasi/Pemasangan`-nya agar estimasi pekerja tidak meleset.

### A. Ringkasan 4 Kategori Utama

| Kategori | Jumlah Baris BQ | Baris Aktif (`qty > 0`) | Total Nilai BQ (Rp) | Porsi Nilai | Estimasi Kerja Langsung (Direct OH) |
|---|---:|---:|---:|---:|---:|
| **1. Material** | 1.365 | 1.308 | Rp 7.650.192.300 | 38,0% | **4.425 OH** *(2.191 Tukang + 2.234 Helper)* |
| **2. Equipment** | 388 | 380 | Rp 6.634.339.200 | 32,9% | **843 OH** *(498 Tukang + 346 Helper)* |
| **3. Armatur** | 1.137 | 1.112 | Rp 5.489.566.500 | 27,3% | **1.555 OH** *(946 Tukang + 609 Helper)* |
| **4. Jasa / Instalasi Terpisah / T&C** | 92 | 92 | Rp 362.263.200 | 1,8% | **656 OH** *(389 Tukang + 268 Helper)* |
| **TOTAL PROYEK (9 ZONA)** | **2.982** | **2.892** | **Rp 20.136.361.200** | **100,0%** | **7.480 Direct OH** *(4.023 Tukang + 3.456 Helper)* |

### B. Rincian Sub-Kategori Lengkap (Apa Saja Isinya di BQ Ini?)

#### 1. Kelompok MATERIAL (1.365 baris | Rp 7,65 Miliar | 4.425 Direct OH)
| Sub-Kategori Material | Baris (Aktif) | Nilai BQ (Rp) | Volume Fisik Utama di BQ |
|---|---:|---:|---|
| **Kabel, Conduit & Instalasi Titik** *(NYFGBY, NA2XFGbY, N2XSEBY, NYY, NYM, NYA, FRC, NYMHY, ITC, UTP Cat 6, FO 12 Core, AWG, BC)* | 558 (549) | Rp 3.661.214.600 | **15.433 meter** kabel utama/feeder + **3.093 titik** instalasi kabel + conduit |
| **Pipa, Fitting & Isolasi Pipa** *(BSP Sch 40/Medium/Seamless, PVC AW, Pipa Refrigerant Tembaga ASTM B280 + Isolasi, Header Pipa, Pipa Gas Buang)* | 646 (605) | Rp 2.805.448.100 | **5.013 m** pipa besi BSP + **2.553 m** pipa PVC AW + **1.909 m** pipa tembaga AC (pasangan gas & liquid) |
| **Ducting & Plenum MVAC** *(Ducting PU, Ducting BJLS 50/60/100, Ducting PVC, Flexible Round Duct, Plenum Box)* | 97 (97) | Rp 692.707.200 | **1.967 m²** ducting PU/BJLS + plenum & flexible round duct |
| **Rak Kabel (Tray & Ladder)** *(Kabel Ladder 600×100, Cable Cage 100–600×100)* | 51 (45) | Rp 237.103.100 | **935 meter** rak kabel (tray & ladder) |
| **Consumable & Bahan Operasional** *(Solar 4.000 L, Oli & Air Radiator Genset)* | 2 (2) | Rp 131.180.200 | 4.000 liter solar + 1 lot oli & coolant |
| **Material Sipil Bantu, Grounding, Fire Stop & Peredam** *(Rockwool 2" 80 kg/m³ ruang genset 327 m², Fire Stop Shaft, Copper Rod 12 m, Bak Kontrol)* | 10 (10) | Rp 122.539.100 | 327 m² peredam suara + 21 m² fire stop + 11 set grounding + 11 bak kontrol |
| **Kabel & Conduit Lift** | 1 (0) | Rp 0 | `qty = 0` di BQ |

#### 2. Kelompok EQUIPMENT (388 baris | Rp 6,63 Miliar | 843 Direct OH + 635 OH di Jasa Instalasi Terpisah)
| Sub-Kategori Equipment | Baris (Aktif) | Nilai BQ (Rp) | Volume Utama di BQ |
|---|---:|---:|---|
| **Panel Listrik, Kontrol, Trafo & UPS** *(PUTR, PUTM, SDP, PL, PP, PAC, MB, Panel Kolam, Panel Gas, PKG Synchronizing, MCP-FA, MDP-FA, UPS)* | 75 (72) | Rp 2.959.084.000 | **78 unit/set** panel listrik & kontrol utama |
| **Pompa, Filter, Heater & Tangki Utama** *(Jockey/Electric/Diesel Fire Pump, Circulation/Overflow/Chemical/Submersible Pump, Sand Filter, Fuel Oil Tank 800 L, Weekly Tank 4.000 L)* | 30 (28) | Rp 1.915.406.100 | **31 unit/set** pompa + tangki solar & sand filter |
| **Peralatan Utama Elektronika / FA / ICT / Sound / Petir** *(IPTV Headend, Access/POE Switch, Rack 15U, Amplifier 240W, Mixer, Equalizer, MDF-TS, Annunciator, Air Terminal Petir)* | 89 (86) | Rp 1.484.024.500 | Perangkat headend, rak server/audio, switch jaringan & penangkal petir |
| **Unit AC & Fan Ventilasi (MVAC)** *(Ceiling Duct, Wall Mounted, Outdoor/VRV, Ceiling Fan, Axial Fan Inline, Propeller Fan, Exhaust Fan Ruang Genset)* | 186 (186) | Rp 275.824.600 | **111 unit AC** *(pengadaan terpisah)* + **139 unit Fan** |
| **Unit Lift & Dumbwaiter** *(LP Tamra 1&2, Royal Villa, Wellness, HL Pres Suite, Panoramic Site Plan, DW Vanna)* | 7 (7) | Rp 0 | **6 unit Lift** + **1 unit Dumbwaiter** |
| **Unit Genset Utama** *(Diesel Generating Set Prime Rating 1.000 kVA Silent)* | 1 (1) | Rp 0 | **1 unit Genset 1.000 kVA** |

#### 3. Kelompok ARMATUR (1.137 baris | Rp 5,49 Miliar | 1.555 Direct OH)
| Sub-Kategori Armatur | Baris (Aktif) | Nilai BQ (Rp) | Volume Utama di BQ |
|---|---:|---:|---|
| **Armatur Lampu, Saklar & Stop Kontak** *(Downlight LED, Track Light, TKO/GMS TL LED + Nicad, Continuous Light LED, Saklar, Stop Kontak)* | 308 (302) | Rp 1.908.520.200 | **1.884 buah** lampu/saklar/stop kontak + **1.141,4 meter** continuous LED |
| **Terminal & Fixture Elektronika** *(Smoke/Heat Detector, MCP, Bell, Flasher, Intercom, Camera Bullet/Dome, Wireless AP, Outlet Data/IP Phone, STB IPTV, Card Reader, Ceiling/Wall/Horn Speaker, JBFA/JBSS, Patch Panel, Antena)* | 327 (325) | Rp 1.679.527.000 | **502** detektor FA/gas + **163** kamera CCTV + **580** speaker + ratusan outlet/AP/TB |
| **Valve, Fitting Terminal & Aksesoris Pipa/Kolam/Gas** *(Gate/Butterfly/Check/BCV/MCV/Solenoid/Floater Valve, Air Vent, Main/Gutter/Floor Drain, Inlet/Vacuum Fitting, Tabung LPG 50 kg, Regulator, Gas Meter, Flow Meter)* | 233 (231) | Rp 1.028.524.300 | Ratusan valve Ø20–200 mm, drain/inlet kolam, & 20+ tabung/regulator gas |
| **Armatur Fire Fighting** *(Sprinkler Head Pendant/Upright, Indoor/Outdoor Hydrant Box, Pillar Hydrant, Siamese Connection, APAR Dry Powder 3kg & CO₂ 5kg + Box, Plate Orifice)* | 109 (109) | Rp 485.206.500 | **590** sprinkler head + **46** IHB/OHB/Pillar/SC + **57** APAR |
| **Grille, Diffuser, Louver & Damper (MVAC)** *(SAD, BGS, RAG, FAL, EAG, EAL, Volume Damper, Exhaust/Intake Grille Genset)* | 140 (140) | Rp 315.438.200 | **809 buah** grille, diffuser, louver & damper |
| **Perlengkapan Maintenance Kolam Renang** *(Vacuum Hose, Telescopic Handle, Leaf Skimmer, Pool Broom, Test Kit DPD)* | 5 (5) | Rp 72.350.300 | Paket serah terima operasional kolam |
| **Safety Device & Aksesoris Lift** *(ARD, Earthquake Sensor, Fire Emergency Return, dll.)* | 15 (0) | Rp 0 | `qty = 0` di BQ (termasuk paket lift) |

#### 4. Kelompok JASA / INSTALASI TERPISAH / T&C (92 baris | Rp 362,26 Juta | 656 Direct OH)
- **Jasa Instalasi Equipment Terpisah (86 baris | Rp 269,12 Juta | 635 OH)**: Instalasi 111 unit AC (Rp 232,75 Juta), Pemasangan 6 unit Lift & 1 Dumbwaiter, Pemasangan & Alignment Genset 1.000 kVA.
- **Testing, Commissioning, Factory Visit & Perizinan (6 baris | Rp 93,14 Juta | 21 OH)**: Load bank test beban aktual genset, uji emisi gas buang, pengurusan SLO, Izin Operasional, Izin DEPNAKER, & Factory Visit (2 org).

---

## 3. Daftar Lengkap Alat Kerja, Alat Bantu & Alat Uji yang Dibutuhkan

Disusun langsung menyesuaikan **item nyata** yang muncul di BQ 9 zona proyek ini:

### A. Alat Umum, Akses Ketinggian & K3 (Wajib untuk Semua Zona)
- **APD Wajib**: Helm safety, rompi reflektif, sepatu safety, sarung tangan (katun, karet isolasi listrik, kulit las), kacamata safety, earplug, masker/respirator (area rockwool/las), *full body harness double lanyard* (kerja plafon/shaft/atap).
- **Akses Kerja**: *Scaffolding* (perancah) + catwalk + roda ber-rem, tangga aluminium A-frame (2–4 m), tangga teleskopik, *mobile tower* untuk area *high ceiling* (Lobby/Wellness/Tamra).
- **Marking & Pengukuran**: *Laser level* (cross-line & rotary), meteran roll 5 m & 50 m, waterpass, selang timbang, kapur/benang marking.
- **Power & Support Umum**: Genset portable / panel kerja sementara + kabel roll heavy duty (ELCB), *chain block* 1–5 ton + *webbing sling* + *shackle* (rigging pompa fire, panel PUTR/SDP, genset, lift), *hand pallet* / troli material.

### B. Alat Kerja per Disiplin BQ

| Disiplin di BQ | Perkakas Tangan & Power Tools | Alat Khusus / Fabrikasi | Alat Ukur & Testing Commissioning |
|---|---|---|---|
| **1. Elektrikal** *(15,4 km kabel, 935 m tray, 78 panel, 1.884 titik lampu/saklar)* | Bor beton SDS-Plus, *cordless drill*, gerinda tangan 4", gergaji besi, tang kombinasi/potong/lancip, obeng isolasi 1000V, *wire stripper*, *hole saw* gypsum (downlight), *fish tape* / kawat pancing kabel | *Hydraulic cable crimping tool* (skun kabel besar s.d. 300 mm²), *heavy duty cable cutter*, *cable roller* & *cable jack* (tarik NYFGBY/NA2XFGbY 150–300 mm²), *pipe bender* conduit, alat bor sumur pantek/grounding ≥12 m | **Insulation Tester (Megger 500V/1000V)**, **Earth Ground Resistance Tester** (uji tahanan < 2 Ω), **Digital Clamp Meter / Multimeter**, **Phase Sequence / Rotation Meter**, **Lux Meter** (uji pencahayaan), **Thermal Camera** (cek koneksi panel) |
| **2. MVAC (AC, Ducting & Ventilasi)** *(111 unit AC, 139 fan, 1.967 m² ducting PU/BJLS, 1.909 m pipa tembaga)* | *Cordless drill*, bor beton, *core drill* beton (tembus pipa/duct), *hand riveter* & tang jepit, kunci inggris/pas/L set, *caulking gun* (silicone sealant) | **Alat fabrikasi Ducting PU** (pisau potong 45°/90°/V-groove, meja kerja), **Alat Ducting BJLS** (gunting seng/snips, *lock former* / *flanging*), **Alat Pipa Tembaga** (*tube cutter*, *tube bender*, *flaring & swaging tool*, **brander las oksigen-asetilen / MAP gas + purging nitrogen**), **Vacuum Pump 2-stage**, **Manifold Gauge R410A/R32**, timbangan refrigerant, *recovery machine* | **Anemometer / Balometer** (uji debit udara CFM pada grille/diffuser), **Thermo-Hygrometer**, **Sound Level Meter** (uji dB fan), *leak detector* refrigerant, *digital clamp meter* |
| **3. Pemadam Kebakaran (Indoor + Outdoor)** *(5.013 m pipa BSP Sch 40/Medium, 590 sprinkler, 46 hydrant/SC, 3 pompa fire)* | Kunci pipa (*pipe wrench*) 14"–36", kunci pas/ring & kunci torsi (baut flange Ø100–200 mm), gerinda potong 14" (*cut-off saw*) & gerinda tangan 4", *chain block* (angkat pipa Ø150–200 mm & pompa diesel/elektrik) | **Mesin Las Listrik (SMAW/Inverter 200–400 A)** + kawat las, **Mesin Senai Pipa (*Pipe Threading Machine* ½"–4")**, **Roll Grooving Machine** (bila pakai *grooved coupling*), *bench vise* / ragum pipa tripod, **Kunci Khusus Sprinkler Head**, kompresor + spray gun (cat merah anti-karat/zinc chromate) | **Hydrostatic Test Pump** (kapasitas min. 16–20 bar + *pressure gauge* terkalibrasi, uji tahan 2 jam sesuai NFPA/SNI), **Pitot Tube / Flow Meter** (uji debit & tekanan nozzle hydrant/pompa), *tachometer* (uji RPM pompa diesel) |
| **4. ICT, Fire Alarm & Sound System** *(502 detektor, 163 CCTV, 580 speaker, FO 12 core, UTP Cat 6)* | Obeng presisi, *wire stripper*, tang potong elektronik, *cordless drill*, *fish tape*, *hole saw* plafon (speaker & detektor), *label printer* kabel | **Crimping Tool RJ45 & Punch Down Tool (Krone/110)**, **Fiber Optic Fusion Splicer + Cleaver + Stripper** (penyambungan FO 12 core multi-mode), *cable comb* (perapihan rak 15U) | **Fluke LAN Cable Tester / Certifier** (UTP Cat 6), **OTDR & Optical Power Meter (OPM)** (uji redaman FO), **Smoke & Heat Detector Tester (Aerosol Solo)**, **Impedance / Audio SPL Meter** (uji speaker & jalur 100V), multimeter, laptop konfigurasi jaringan/CCTV/MCFA |
| **5. Kolam Renang & Pond** *(2.553 m pipa PVC AW, 31 pompa/filter, ratusan drain/inlet)* | *PVC pipe cutter*, gergaji besi, kunci pipa, kunci strap (buka-tutup union PVC & filter), *caulking gun* waterproof sealant | *Heat gun* (bending terbatas bila perlu), *core drill* dinding ruang pompa, *chain block* kecil (posisikan sand filter & pompa) | **Hydrostatic Test Pump** (tekanan rendah 3–4 bar untuk pipa PVC AW), **Test Kit DPD / pH & Chlorine Meter** (sudah masuk BQ), multimeter/clamp meter pompa |
| **6. Sistem Gas (LPG 50 kg & Pipa Seamless)** *(Pipa BS Seamless Sch 40, 20 tabung LPG, gas detector)* | Kunci pipa, kunci pas/torsi, gerinda potong, *pipe stand* | **Mesin Las Listrik / Argon (TIG)** khusus pipa seamless gas bertekanan, mesin senai pipa, alat *radiography/dye penetrant* (bila disyaratkan RKS) | **Pneumatic / Nitrogen Pressure Test Kit** + *pressure gauge* presisi, cairan *soap bubble* & **Electronic Gas Leak Detector**, alat kalibrasi sensor gas detector |
| **7. Genset 1.000 kVA & Ruang Peredam** *(Genset 1.000 kVA, Weekly Tank 4.000 L, 327 m² rockwool)* | Kunci torsi besar, linggis/skid baja, alat pasang *spindle pin* rockwool & *wire screen* | **Mobile Crane (25–50 ton) / Forklift berat + Roller Skid** (rigging genset & tangki 4.000 L), mesin las (rangka tangki, pipa knalpot & ducting BJLS 100) | **Load Bank Tester** (uji beban 25%–50%–75%–100%–110%), **Gas Analyzer** (uji emisi), **Sound Level Meter** (uji peredam suara ruang genset), **Vibration Meter**, *Megger* |
| **8. Lift & Dumbwaiter** *(6 Lift + 1 Dumbwaiter — Subkon Spesialis)* | Perkakas mekanik & elektrik presisi, *plumb line* / laser vertikal | **Tirfor / Electric Chain Hoist** di puncak *shaft*, *scaffolding* dalam *hoistway* / *false car*, mesin las bracket rel (*guide rail*) | **Rail Alignment Gauge**, **Tachometer** (uji kecepatan), **Load Cell / Anak Timbangan Uji** (uji beban 100%–125%), alat uji *safety gear*, ARD & sensor gempa |

---

## 4. Estimasi Kebutuhan Tenaga Kerja (Pekerja) Berdasarkan Data BQ

### A. Metodologi Perhitungan (Transparan & Terukur)
1. **Basis Data**: Dihitung baris-per-baris dari **2.892 baris BQ aktif (`qty > 0`)**.
2. **Anti Hitung Ganda**: Untuk pasangan `Pengadaan` + `Instalasi` (Unit AC, Lift, Dumbwaiter, Genset), beban kerja hanya dihitung **1 kali** pada baris `Instalasi/Pemasangan` (`0 OH` pada baris pengadaan).
3. **Koefisien Produktivitas (Orang-Hari / OH)**: Mengacu pada **AHSP Permen PUPR No. 8/2023** dan standar produktivitas lapangan MEP Indonesia (1 OH = 1 orang × 8 jam kerja efektif):
   - Pipa besi BSP Sch 40/Medium: `~9 m/hari` per pasang (1 Tukang + 1 Helper → `0,11 T + 0,11 H` OH/m)
   - Pipa PVC AW: `~20 m/hari` per pasang (`0,05 T + 0,05 H` OH/m)
   - Pipa tembaga refrigerant + isolasi: `~10 m/hari` per pasang (`0,10 T + 0,10 H` OH/m)
   - Ducting PU / BJLS: `~10 m²/hari` per pasang (`0,10 T + 0,10 H` OH/m²)
   - Rak kabel (tray/ladder): `~10 m/hari` per pasang (`0,10 T + 0,10 H` OH/m)
   - Kabel feeder besar (≥70 mm² / NYFGBY): `~12 m/hari` (`0,08 T + 0,12 H` OH/m — butuh helper lebih banyak)
   - Kabel feeder/utama kecil: `~33 m/hari` (`0,03 T + 0,03 H` OH/m)
   - Kabel instalasi titik + conduit: `~7 titik/hari` (`0,14 T + 0,10 H` OH/titik)
   - Lampu/Saklar/Stop Kontak: `~10 bh/hari` (`0,10 T + 0,06 H` OH/bh); Sprinkler Head: `~11 bh/hari` (`0,09 T + 0,06 H`); Grille/Diffuser: `~8 bh/hari` (`0,12 T + 0,08 H`); Detektor/Speaker/Outlet: `~8 bh/hari` (`0,12 T + 0,08 H`); CCTV/JB: `~4–5 bh/hari` (`0,22 T + 0,14 H`)
   - Panel utama (`PUTR`/`SDP`/`PKG`/`MCP-FA`): `3 T + 2 H` OH/unit; Panel sub (`PL`/`PP`/`MB`): `1,2 T + 0,8 H` OH/unit
   - Pompa Fire/Tank 4.000 L: `4 T + 4 H` OH/unit; Pompa Kolam/Filter: `1,5 T + 1,5 H` OH/unit
   - Unit AC: Ceiling/Duct (`1 T + 1 H` OH/unit), Wall Mounted (`0,5 T + 0,5 H` OH/unit), Outdoor/VRV (`1,5 T + 1,5 H` OH/unit)
   - Lift (tim spesialis): `36 T + 18 H` OH/unit (~3 minggu untuk 2 teknisi + 1 helper); Dumbwaiter: `12 T + 6 H` OH/unit; Genset 1.000 kVA: `6 T + 6 H` OH (rigging & alignment).
4. **Pengawasan Lapangan (Overhead AHSP)**:
   - **Kepala Tukang**: `1` per `7` Tukang Spesialis → **575 OH**
   - **Mandor / Site Supervisor Lapangan**: `1` per `15` Pekerja Langsung → **499 OH**

### B. Total Beban Kerja Proyek (9 Zona)

| Komponen Tenaga Kerja | Total Beban Kerja (Orang-Hari / OH) |
|---|---:|
| **Tukang Spesialis MEP** *(Listrik, Pipa/Las, AC/Ducting, Elektronika, Lift)* | **4.023 OH** |
| **Helper / Pembantu Tukang** | **3.456 OH** |
| *Subtotal Pekerja Langsung (Direct Manpower)* | ***7.480 OH*** |
| **Kepala Tukang** *(1 : 7 Tukang)* | **575 OH** |
| **Mandor Lapangan** *(1 : 15 Pekerja Langsung)* | **499 OH** |
| **GRAND TOTAL TENAGA KERJA LAPANGAN** | **8.554 OH** |

### C. Simulasi Jumlah Pekerja Berdasarkan Durasi Jadwal Proyek *(25 Hari Kerja/Bulan)*

Karena jumlah orang sangat bergantung pada **berapa bulan target waktu pelaksanaan**, berikut 4 skenario jadwal *(termasuk estimasi **Puncak / Peak Manpower** faktor `1,25×` sesuai kurva-S konstruksi)*:

| Skenario Durasi MEP | Hari Kerja (HK) | Rata-Rata Total Orang | Komposisi Rata-Rata (Tukang / Helper / K.Tukang / Mandor) | **Puncak (*Peak* 1,25×)** |
|---|---:|---:|---|---:|
| **Cepat — 4 Bulan** | 100 HK | **86 orang** | 41 Tukang + 35 Helper + 6 K.Tukang + 5 Mandor | **107 orang** *(94 langsung)* |
| **Normal — 6 Bulan** *(Acuan)* | 150 HK | **58 orang** | 27 Tukang + 24 Helper + 4 K.Tukang + 4 Mandor | **72 orang** *(63 langsung)* |
| **Moderat — 9 Bulan** | 225 HK | **39 orang** | 18 Tukang + 16 Helper + 3 K.Tukang + 3 Mandor | **48 orang** *(42 langsung)* |
| **Panjang — 12 Bulan** | 300 HK | **29 orang** | 14 Tukang + 12 Helper + 2 K.Tukang + 2 Mandor | **36 orang** *(32 langsung)* |

*(Catatan: Jumlah di atas adalah pekerja fisik lapangan — belum termasuk staf manajemen proyek di direksi keet seperti Project Manager, Site Manager, QA/QC, Drafter, Admin Gudang/Logistik, & Safety Officer/HSE.)*

### D. Pembagian Pekerja per Disiplin (Pola Penempatan Lapangan Nyata)

Di lapangan, disiplin besar bekerja **kontinu** sepanjang proyek, sedangkan disiplin khusus (Lift, Genset, Gas) dikerjakan secara **paket/periodik** saat ruang mesin/*shaft* siap:

| Disiplin Pekerjaan | Total Nilai BQ (Rp) | Direct OH (Tukang + Helper) | Pola Kerja | Rekomendasi Tim (Skema 6 Bln) | Rekomendasi Tim (Skema 9 Bln) |
|---|---:|---:|---|---|---|
| **Elektrikal** *(Panel, Kabel, Tray, Lampu, Petir)* | Rp 6.897.360.300 | **1.774 OH** *(975 T + 799 H)* | Kontinu | **12 org** *(7 Tukang Listrik + 5 Helper)* | **8 org** *(5 Tukang + 3 Helper)* |
| **MVAC** *(AC, Ducting, Pipa Tembaga, Fan, Grille)* | Rp 2.579.333.800 | **1.635 OH** *(843 T + 792 H)* | Kontinu | **11 org** *(6 Tukang AC/Ducting + 5 Helper)* | **8 org** *(4 Tukang + 4 Helper)* |
| **Pemadam Kebakaran** *(Indoor + 9 item Outdoor)* | Rp 3.148.580.300 | **1.416 OH** *(737 T + 680 H)* | Kontinu | **10 org** *(5 Tukang Pipa/Las + 5 Helper)* | **7 org** *(4 Tukang + 3 Helper)* |
| **ICT** *(CCTV, Data, WiFi, IPTV, Access Control)* | Rp 3.050.179.400 | **662 OH** *(384 T + 278 H)* | Kontinu | **5 org** *(3 Teknisi ICT/FO + 2 Helper)* | **3 org** *(2 Teknisi + 1 Helper)* |
| **Kolam Renang & Pond** *(Pompa, Filter, PVC)* | Rp 2.281.444.600 | **556 OH** *(294 T + 261 H)* | Bertahap | **4 org** *(2 Tukang Plumbing + 2 Helper)* | **3 org** *(2 Tukang + 1 Helper)* |
| **Sound System (PA & EVAC)** | Rp 641.481.300 | **453 OH** *(213 T + 240 H)* | Bertahap | **3 org** *(2 Teknisi Audio + 1 Helper)* | **2 org** *(1 Teknisi + 1 Helper)* |
| **Fire Alarm (MCFA, Detektor, FRC)** | Rp 852.807.700 | **367 OH** *(202 T + 165 H)* | Bertahap | **3 org** *(2 Teknisi FA + 1 Helper)* | **2 org** *(1 Teknisi + 1 Helper)* |
| **Lift & Dumbwaiter** *(6 Lift + 1 DW)* | Rp 0 *(terpisah)* | **342 OH** *(228 T + 114 H)* | **Paket Subkon** | **1–2 tim spesialis** *(3–6 org selama 2,5–4,5 bln)* | **1 tim spesialis** *(3 org selama ~4,5 bln)* |
| **Genset 1.000 kVA & Ruang Peredam** | Rp 394.401.500 | **183 OH** *(96 T + 86 H)* | **Paket Khusus** | **4–6 org** *(durasi intensif ~1–1,5 bln)* | **4 org** *(durasi intensif ~1,5–2 bln)* |
| **Sistem Gas (LPG 50 kg & Pipa Seamless)** | Rp 290.772.300 | **92 OH** *(51 T + 40 H)* | **Paket Khusus** | **3–4 org** *(durasi intensif ~1 bln)* | **2–3 org** *(durasi intensif ~1,5 bln)* |

### E. Distribusi Beban Kerja & Nilai BQ per 9 Zona Bangunan

Membantu menentukan **prioritas penempatan kru** di lapangan — 4 zona terbesar (*Tamra, Royal Villa, Wellness, Pressuite*) menyerap **81,5%** total beban tenaga kerja langsung!

| Peringkat | Zona Bangunan | Baris BQ | Nilai BQ (Rp) | Material / Armatur / Equipment / Jasa | Direct OH (Tukang + Helper) | Porsi Kerja |
|---:|---|---:|---:|---|---:|---:|
| 1 | **Tamra** | 755 | Rp 7.921.216.000 | 338 M / 277 A / 120 E / 20 J | **1.976 OH** *(1.069 T + 907 H)* | **26,4%** |
| 2 | **Royal Villa** | 673 | Rp 3.936.164.300 | 309 M / 254 A / 84 E / 26 J | **1.761 OH** *(948 T + 813 H)* | **23,5%** |
| 3 | **Wellness** | 593 | Rp 2.873.645.600 | 275 M / 226 A / 75 E / 17 J | **1.309 OH** *(688 T + 621 H)* | **17,5%** |
| 4 | **Pressuite** | 512 | Rp 2.360.348.300 | 247 M / 200 A / 53 E / 12 J | **1.054 OH** *(547 T + 506 H)* | **14,1%** |
| 5 | **Vanna** | 319 | Rp 1.480.146.000 | 154 M / 128 A / 34 E / 3 J | **484 OH** *(257 T + 227 H)* | **6,5%** |
| 6 | **Elevator** *(lintas zona)* | 30 | Rp 0 | 1 M / 15 A / 7 E / 7 J | **342 OH** *(228 T + 114 H)* | **4,6%** |
| 7 | **Site Plan** | 25 | Rp 937.718.800 | 17 M / 4 A / 4 E / 0 J | **277 OH** *(138 T + 139 H)* | **3,7%** |
| 8 | **Genset** | 37 | Rp 394.401.500 | 10 M / 14 A / 6 E / 7 J | **183 OH** *(96 T + 86 H)* | **2,4%** |
| 9 | **Arrival** | 38 | Rp 232.720.700 | 14 M / 19 A / 5 E / 0 J | **94 OH** *(51 T + 43 H)* | **1,3%** |
| | **TOTAL** | **2.982** | **Rp 20.136.361.200** | **1.365 M / 1.137 A / 388 E / 92 J** | **7.480 OH** *(4.023 T + 3.456 H)* | **100,0%** |

---

## 5. Sumber Data Tambahan yang Dibutuhkan dari Pemilik Proyek (Agar Akurasi Mendekati 100%)

Estimasi di atas sudah memakai **volume riil seluruh 2.982 baris BQ** dan **standar produktivitas MEP Indonesia (AHSP PUPR 8/2023)**. Namun untuk menajamkan hitungan pekerja, alat, dan klasifikasi hingga presisi lapangan proyek ini, sumber berikut akan sangat membantu jika kamu bersedia memberikannya:

1. **Master Time Schedule / Kurva-S Proyek**: Berapa bulan durasi kontrak MEP keseluruhan, dan apakah ke-9 bangunan dikerjakan **paralel** atau **bertahap** (mis. Tamra & Royal Villa dulu, baru Wellness & Pressuite)?
2. **Jam Kerja & Sistem Shift**: Apakah proyek memakai 8 jam/hari (6 hari kerja/minggu = 25 HK/bulan), atau ada lembur rutin / shift malam?
3. **Batas Lingkup Kontraktor vs Subkon/Owner**:
   - Apakah **Lift/Elevator (7 unit)**, **Unit AC (111 unit)**, dan **Genset 1.000 kVA** dikerjakan oleh tim internal proyek atau subkontraktor spesialis terpisah?
   - Apakah **Plumbing Air Bersih / Air Kotor / Air Hujan** memang tidak masuk paket BQ ini (di file BQ, `PEKERJAAN PLUMBING` hanya berisi 9 item Outdoor Hydrant Site Plan)?
4. **RKS / Spesifikasi Teknis & Gambar Kerja (Shop Drawing)**: Untuk mengonfirmasi metode sambungan pipa BSP (las penuh vs *grooved coupling* — sangat memengaruhi kebutuhan mesin las vs *roll groover* & kecepatan kerja 20–35%!) serta ketinggian plafon (*high ceiling* → butuh *scaffolding* ekstra atau *scissor lift*).
5. **Sinkronisasi Data BQ Terbaru**: Konfirmasi apakah 9 file `cjs/add_pekerjaan/*.json` (2.982 baris) ini sudah 100% identik dengan tabel `progress_pekerjaan` terbaru di Supabase (termasuk apakah 90 baris `qty = 0` memang tidak dikerjakan).
6. **Daftar Alat Kerja yang Sudah Dimiliki Perusahaan**: Supaya daftar alat di Bagian 3 bisa langsung dibandingkan dengan aset gudang (`Stok Alat Bantu` di Inventory) untuk menghasilkan daftar **Kekurangan Alat yang Harus Dibeli/Disewa**.

---

## 6. Tindak Lanjut & Jawaban atas 6 Tanggapan Pemilik Proyek *(Update: 31 Des 2026)*

> Seluruh verifikasi di bawah dilakukan langsung dari konversi CSV file `20. MASTER SCHEDULE - Atiara PT PRABU MT 2026#.xlsx` (sheet `MASTER SCH` & `KEBUTHN TENAGA`) dan query langsung database Supabase (`progress_pekerjaan`, `barang`, `spb`).

### 1. Master Time Schedule (`MASTER SCH` & `KEBUTHN TENAGA`)
- **Durasi MEP Keseluruhan (`MASTER SCH`)**: **`JULY'2026 W2` s.d. `JANUARI'2028 W4` = 79 minggu aktif (~18,5–19 bulan)** *(kolom timeline total dimulai `APRIL'2026 W1`, tetapi bobot rencana MEP mulai minggu ke-1 = `JULY'2026 W2`)*.
- **Pola Pelaksanaan**: **Paralel / Tumpang Tindih (*staggered*)** di seluruh zona utama — *bukan* berurutan satu per satu:
  | Kode | Zona / Paket di `MASTER SCH` | Bobot* | Rentang Jadwal Aktif | Aktif |
  |---|---|---:|---|---:|
  | I | `PRELIME` | 4,57% | `JULY'2026 W2` → `JANUARI'2028 W2` | 76 mgg |
  | II | `"TAMRA" ALL DAY DINING BUILDING` | 38,35% | `FEB'2027 W1` → `JANUARI'2028 W2` | 47 mgg |
  | III | `"SANTVANA" WELLNESS CENTER BUILDING` | 13,62% | `DECEMBER'2026 W1` → `JANUARI'2028 W2` | 57 mgg |
  | IV | `"VANNA" SPECIALITY RESTO BUILDING` | 7,01% | `MARCH'2027 W5` → `JANUARI'2028 W4` | 44 mgg |
  | V | `"NIVESHA" ROYAL VILLA BUILDING` | 18,65% | `MAY'2027 W3` → `DES'2027 W4` | 33 mgg |
  | VI | `ARRIVAL BUILDING` | 1,10% | `JULY'2027 W1` → `JANUARI'2028 W4` | 30 mgg |
  | VII | `PRESIDENTIAL SUITE BUILDING` | 11,19% | `MAY'2027 W3` → `DES'2027 W2` | 31 mgg |
  | VIII | `SITE PLAN MEP` | 4,44% | `MARCH'2027 W5` → `JANUARI'2028 W4` | 44 mgg |
  | IX | `TEST COMISSIONING` | 1,06% | `MARCH'2027 W5` → `JANUARI'2028 W4` | 44 mgg |
  *(Catatan audit Excel: ada `#REF!` di `R13` kolom `DL` dan `R307–R309` pada `DECEMBER'2026 W3`; baris total `IX` juga berisi subtotal `100%` sehingga penjumlahan mentah menjadi `200%`; ejaan bulan `FEBRUAARY'2027`, `NOVEMBERBER'2027`, `DESEMBERBER'2027`.)*
- **Rencana Tenaga Kerja di `KEBUTHN TENAGA`** (`AUGUST'2026 W3` → `NOVEMBER'2027 W4` = **60 minggu**, berhenti ±2 bulan lebih awal dari akhir `MASTER SCH`):
  - **Rata-rata**: **19,3 orang** | **Min**: **2 orang** | **Puncak (*Peak*)**: **24 orang** (terjadi di **23 minggu** sepanjang Nov'26–Feb'27 & Jun–Jul'27).
  - **Total orang-minggu**: **1.158 orang-minggu** → **6.948 OH** *(asumsi 6 HK × 8 jam = 48 jam/mgg)*.
  - **Perbandingan dengan AHSP BQ (Bagian 4)**: estimasi BQ kita menghasilkan **7.480 Direct OH** (**8.554 OH** termasuk pengawasan) — sangat selaras dengan `KEBUTHN TENAGA` (**6.948 OH** di jadwal 48 jam/mgg, atau naik bila lembur dihitung di poin 2!).
  - **Rincian `KEBUTHN TENAGA` per disiplin**: Elektronik (237 org-mgg, avg 4,2 / peak 5), Listrik (229, avg 4,1 / peak 5), Hydrant & Sprinkler (166, avg 3,0 / peak 3), Ducting (148, avg 2,8 / peak 3), Kolam Renang (133, avg 2,8 / peak 3), AC (133, avg 2,8 / peak 3), Welder (112, avg 2,0 / peak 2).
  - **Catatan penting**: **Lift & Dumbwaiter (6+1 unit, 342 OH)** tidak tercatat di `MASTER SCH` maupun `KEBUTHN TENAGA` (kemungkinan memang ditangani subkon terpisah).

### 2. Dampak Jam Kerja & Lembur (`8 jam/hari + 3 hari lembur × 6 jam/hari`)
- **Jika 6 hari kerja/minggu** (`6×8 + 3×6 = 66 jam/minggu = 8,25 OH/orang-minggu`, setara ~1,375× jam normal 48 jam/mgg):
  - Total kapasitas `KEBUTHN TENAGA` (1.158 org-mgg) menjadi **9.554 OH** *(vs. beban BQ 7.480 Direct OH / 8.554 Total OH termasuk Mandor & Kepala Tukang)* — **artinya jumlah puncak 24 orang + lembur 3 hari/mgg cukup secara total jam kerja** untuk menutup seluruh beban BQ + *margin* ~11% untuk pengawasan/pekerjaan ulang/area *high ceiling*!
- **Jika 5 hari kerja/minggu** (`5×8 + 3×6 = 58 jam/minggu = 7,25 OH/orang-minggu`):
  - Total kapasitas menjadi **8.396 OH** — cukup ketat untuk menutup total 8.554 OH (Direct + Pengawasan), perlu tambahan ±1–2 orang saat puncak *Tamra + Royal Villa*.
- *(Konfirmasi kecil yang masih berguna: 1 minggu proyek ini = **6 hari** atau **5 hari** kerja? Dan perlu diperhatikan faktor kelelahan / produktivitas lembur 6 jam biasanya turun 10–20%.)*

### 3. Lingkup Pemasangan (Semua Instalasi oleh Tim ME Ini)
- Jika **100% instalasi** (termasuk **111 unit AC**, **Genset 1.000 kVA**, dan **6 Lift + 1 Dumbwaiter**) dikerjakan tim ME ini, maka:
  - **342 OH Lift/DW** + **183 OH Genset** harus ditambahkan ke perencanaan kru & alat khusus (`Tirfor/electric hoist`, `scaffolding hoistway`, `mobile crane 25–50 ton`, `load bank tester`).
  - Pastikan apakah paket **Plumbing air bersih/kotor/hujan** memang di luar paket BQ ini (di BQ hanya ada 9 item Outdoor Hydrant Site Plan berlabel Plumbing).

### 4. Metode Sambungan Pipa BSP (Belum Ada RKS/Shop Drawing)
- Karena keterangan teknis sambungan pipa belum dicantumkan ke Anda, rencana alat harus **menyiapkan keduanya** (*las penuh + threading/grooving* untuk skenario cadangan). Ini sudah sesuai dengan inventaris gudang yang punya **Mesin Travo Las 200 A (2 unit)** dan **Mesin Senai ½–2" (1 unit)**.
- Saat gambar kerja / RKS diterima nanti, konfirmasi kembali:
  - Apakah pipa BSP Ø≥65–150 mm memakai **las penuh + flange** atau **grooved coupling**?
  - Berapa ketinggian plafon area *high ceiling* (Tamra/Lobby/Wellness)?

### 5. Sinkronisasi BQ JSON vs Supabase (Terverifikasi 100%)
- Sudah dicek langsung ke tabel `public.progress_pekerjaan` di Supabase:
  - **Total baris = `2.982` baris** (sama persis dengan 9 file `cjs/add_pekerjaan/*.json`), total nilai **Rp 20.136.361.200**.
  - Rincian aktif: *tamra* 755 (736 aktif), *royal villa* 673 (662), *wellness* 593 (573), *pressuite* 512 (503), *vanna* 319 (307), *arrival* 38 (38), *genset* 37 (37), *elevator* 30 (14), *site plan* 25 (22).

### 6. Gap Alat Kerja Gudang (`public.barang` kategori `Alat Bantu`: 165 item — 99 `stok > 0`, 66 `stok = 0`)
- **Sudah tersedia (`stok > 0`)**: Travo Las 200 A (2), Mesin Senai ½–2" (1) + Mata Senai (1), Gerinda Tangan 4" (5) + Potong 14" (1), Bor Beton/Besi/Duduk, Coring + Mata 3"–8", Jack Hammer Heavy (1), Vacuum AC (1), Analizer VMG-2-R410-B (1), Flaring VFT-808E (1), Tube Cutter VTC32 (1), Per Bending (1 set), Element/Gunting PPR, Mesin Las PVC (1), Test Pump Electric (1), Megger Instalasi 3005A (1) + Grounding Test (1), Multitester (4), Tang Ampere (1), Tang Skun Hidrolik 16–500 mm² (1) + Manual (1), Tang Crimping Cat5e/Cat6 (2), Laser Level (2), Chain Block 3T & 5T (2), Webbing Sling 3T (2), Tangga Aluminium 2 m (2) & 3 m (2), Helm (40), Kacamata Safety Bening (10), Kedok Las (2).
- **Tercatat tapi `stok = 0` (perlu cek di lapangan / restock)**: `Scaffolding c/w Cross & Joint`, `Catwalk Scaffolding`, `Roda Scaffolding`, `Hand pump manual test 50 BAR`, `Test pump electrical 60 BAR`, `Lamp test UTP`, `Mesin bor charger battery`.
- **Belum ada di data gudang (prioritas beli / sewa)**:
  - **K3 Ketinggian & APD**: *Full Body Harness double lanyard*, *Earplug*.
  - **ICT / FO / FA**: *Fusion Splicer FO + Cleaver*, *OTDR & OPM*, *Fluke LAN Certifier*, *Solo Smoke/Heat Detector Tester*.
  - **MVAC / Testing**: *Anemometer / Balometer*, *Thermo-Hygrometer*, *Sound Level Meter*, *Recovery Machine Refrigerant*, *Electronic Gas/Refrigerant Leak Detector*, *Timbangan Refrigerant*.
  - **Elektrikal / Genset / Rigging**: *Phase Sequence Meter*, *Lux Meter*, *Thermal Camera*, *Load Bank Tester*, *Hand Pallet*, *Mobile Crane / Forklift* (sewa saat rigging Genset & Tangki 4.000 L).
  - **Pemadam Kebakaran**: *Mesin Las tambahan* bila 2 unit tidak cukup saat paralel, *Roll Grooving Machine* (hanya jika RKS pakai *grooved coupling*), *Pitot Tube / Flow Meter*, *Kunci Sprinkler Head*.

---

## 7. Update Database `public.spb`: Kolom Baru `kategori` *(31 Des 2026)*

- **Migrasi skema**: [`supabase/migrations/20261231_add_spb_kategori.sql`](../../supabase/migrations/20261231_add_spb_kategori.sql)
  - Menambah kolom nullable `public.spb.kategori text` dengan constraint `CHECK (kategori IS NULL OR kategori IN ('Instalasi', 'Armatur', 'Equipment', 'Alat Bantu'))` dan index `idx_spb_kategori`.
- **Hasil klasifikasi seluruh 1.312 baris `public.spb`**:
  | Kategori | Jumlah Baris | Porsi | Cakupan Utama |
  |---|---:|---:|---|
  | `Instalasi` | **889** | 67,8% | Kabel, pipa, fitting, ducting, isolasi, tray/ladder, support/baut/besi siku/UNP, skun, lem/sealant, cat anti-karat, freon, sand silica |
  | `Alat Bantu` | **219** | 16,7% | Perkakas & mesin kerja, APD/K3, scaffolding sementara, consumable kerja, dan perlengkapan/listrik sementara *Material Office & Gudang Proyek* |
  | `Equipment` | **94** | 7,2% | PUTR, Transformator, panel `PL/PP/SDP/PAC`, `Bocx Control Panel Set`, box panel, kontaktor/overload/timer panel, pompa fire/kolam, sand filter, heat pump, tangki, trafo UWL, tombak penangkal petir |
  | `Armatur` | **81** | 6,2% | Valve (`Gate`, `Butterfly`, `Check`, `Ball`, `Floating`, `BCV`, `MCV`), `Water Flow Switch`, `Automatic Air Vent`, damper, APAR, hydrant box/pillar/siamese, lampu kolam, drain/inlet/skimmer kolam, pressure gauge, photocell, RJ11/RJ45 |
  | `NULL` *(Belum yakin)* | **29** | 2,2% | Dibiarkan kosong agar tidak salah klasifikasi — perlu konfirmasi/sumber pemilik proyek |
- **Daftar 29 baris yang dibiarkan `NULL` (perlu konfirmasi Anda)**:
  1. `Pekerjaan sprinkler` (**11 baris**, SPB `58#R2`–`61#R2`, `63#R1`, `68`–`72`) — tampak seperti baris judul/placeholder tanpa rincian barang.
  2. `Fitting fiting` (**3 baris**, SPB `64#R1`–`66#R1`), `Material Support` (**3 baris**, SPB `17–19 #R1`), `Material bantu` (**2 baris**, SPB `62#R2`, `67#R1`) — nama terlalu umum tanpa spesifikasi.
  3. `All Material Schneider` (**3 baris**, SPB `17–19 #R1`) — label paket tanpa rincian item.
  4. `Waterco Slip Fit White Low Profile-50mm` (**3 baris**, SPB `17–19 #R1`) — perlu kepastian apakah fitting inlet/return kolam (`Armatur`).
  5. `Paramount SP5000 (Concrete)` (**1 baris**, SPB `17 #R1`) — perlu kepastian apakah *in-floor nozzle/water valve* (`Armatur` atau `Equipment`).
  6. `Vinyl lem` & `Vinyl non lem` (**2 baris**, SPB `37`, `AC&Alat kerja`) — diduga lakban/isolasi AC (`Instalasi`), perlu konfirmasi.
  7. `FC pompa solar` (**1 baris**, SPB `62`, `Tangki solar`) — singkatan ambigu (`Flow Control` / `Foot Check` / lainnya).
- **Catatan tambahan untuk konfirmasi**: Item operasional di `Material Office & Gudang Proyek` (mis. `Laptop`, `Printer`, `Komputer/PC`, `Meja/Kursi Kerja`, `Mobil Operasional`, `AC Split Wall` kantor) dikelompokkan ke `Alat Bantu` proyek; beri tahu jika ingin aset kantor dipisah ke `Equipment`.
