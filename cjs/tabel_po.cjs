const fs = require("node:fs");
const path = require("node:path");
const { createClient } = require("@supabase/supabase-js");

require("dotenv").config({
  path: path.join(__dirname, "../.env.local"),
});

// ================================
// KONFIGURASI
// ================================
const OUTPUT_DIR = path.join(__dirname, "po");
const TABLE_NAME = "po";
const PAGE_SIZE = 1000;
const GROUP_SIZE = 10; // Rentang nomor dokumen per folder (1-10, 11-20, dst.)

function getFolderNameByDocNo(docNo) {
  const match = String(docNo || "").match(/\d+/);
  if (!match) return "lainnya";
  const num = parseInt(match[0], 10);
  if (!Number.isFinite(num) || num <= 0) return "lainnya";
  const startId = Math.floor((num - 1) / GROUP_SIZE) * GROUP_SIZE + 1;
  const endId = startId + GROUP_SIZE - 1;
  return `${startId}-${endId}`;
}

// ================================
// EXPORT DATA PO
// ================================
async function exportPO() {
  try {
    const supabaseUrl = process.env.VITE_SUPABASE_URL;
    const supabaseKey = process.env.VITE_SUPABASE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      throw new Error(
        "VITE_SUPABASE_URL atau VITE_SUPABASE_KEY tidak ditemukan di .env.local"
      );
    }

    console.log("Konfigurasi Supabase ditemukan.");
    console.log(`Mengambil data tabel ${TABLE_NAME}...`);

    const supabase = createClient(supabaseUrl, supabaseKey);

    const allData = [];
    let offset = 0;

    // ================================
    // 1. AMBIL SELURUH DATA
    // ================================
    while (true) {
      console.log(
        `Mengambil baris ${offset + 1} sampai ${offset + PAGE_SIZE}...`
      );

      const { data, error } = await supabase
        .from(TABLE_NAME)
        .select("*")
        .order("id", { ascending: true }) // Tetap pakai ID untuk paginasi
        .range(offset, offset + PAGE_SIZE - 1);

      if (error) throw new Error(`Gagal mengambil data: ${error.message}`);
      if (!data || data.length === 0) break;

      allData.push(...data);
      console.log(`Data halaman ini: ${data.length} | Total: ${allData.length}`);

      if (data.length < PAGE_SIZE) break;
      offset += PAGE_SIZE;
    }

    // ================================
    // 2. KELOMPOKKAN DATA BERDASARKAN NO_PO
    // ================================
    console.log("\nMengelompokkan data berdasarkan No PO...");
    const groupedData = {};

    allData.forEach((item) => {
      const noPo =
        item.no_po !== null &&
        item.no_po !== undefined &&
        String(item.no_po).trim() !== ""
          ? String(item.no_po).trim()
          : "Tanpa-PO";
      if (!groupedData[noPo]) {
        groupedData[noPo] = [];
      }
      groupedData[noPo].push(item);
    });

    // Ambil daftar No PO yang unik, lalu urutkan secara natural (1, 2, 10...)
    const uniquePoList = Object.keys(groupedData);
    uniquePoList.sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" })
    );

    // Urutkan isi barang di dalam masing-masing PO berdasarkan id
    for (const po of uniquePoList) {
      groupedData[po].sort((a, b) => Number(a.id || 0) - Number(b.id || 0));
    }

    // ================================
    // 3. BERSIHKAN FOLDER LAMA & SIMPAN FILE
    // ================================
    fs.rmSync(OUTPUT_DIR, { recursive: true, force: true });
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });

    let totalFiles = 0;

    for (const noPo of uniquePoList) {
      // Bersihkan no_po dari karakter yang tidak valid untuk nama file
      const safeNoPo = String(noPo).replace(/[^a-zA-Z0-9-_]/g, "_");

      // Tentukan folder berdasarkan rentang nomor PO sebenarnya (misal: 79 -> "71-80", non-angka -> "lainnya")
      const folderName = getFolderNameByDocNo(noPo);
      const folderPath = path.join(OUTPUT_DIR, folderName);

      fs.mkdirSync(folderPath, { recursive: true });

      // Nama file: po-1.json
      const fileName = `po-${safeNoPo}.json`;
      const filePath = path.join(folderPath, fileName);

      // Simpan array dari data barang ke dalam satu file
      fs.writeFileSync(
        filePath,
        JSON.stringify(groupedData[noPo], null, 2),
        "utf8"
      );

      totalFiles++;
      console.log(`Berhasil (${groupedData[noPo].length} data): po/${folderName}/${fileName}`);
    }

    // ================================
    // INFORMASI HASIL EXPORT
    // ================================
    console.log("\n====================================");
    console.log("EXPORT PO BERHASIL");
    console.log("====================================");
    console.log(`Nama tabel     : ${TABLE_NAME}`);
    console.log(`Total baris DB : ${allData.length}`);
    console.log(`Total file PO  : ${totalFiles} file`);
    console.log(`No PO awal     : ${uniquePoList.length ? uniquePoList[0] : "-"}`);
    console.log(`No PO akhir    : ${uniquePoList.length ? uniquePoList[uniquePoList.length - 1] : "-"}`);
    console.log(`Folder hasil   : ${OUTPUT_DIR}`);
    console.log("====================================");

  } catch (error) {
    console.error("\nEXPORT GAGAL!");
    console.error("Pesan error:", error.message);
    process.exitCode = 1;
  }
}

// Jalankan export
exportPO();
