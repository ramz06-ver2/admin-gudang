const fs = require("node:fs");
const path = require("node:path");
const { createClient } = require("@supabase/supabase-js");

require("dotenv").config({
  path: path.join(__dirname, "../.env.local"),
});

// ================================
// KONFIGURASI
// ================================
const OUTPUT_FILE = path.join(__dirname, "tabel_barang_masuk.json");
const TABLE_NAME = "barang_masuk";
const PAGE_SIZE = 1000;

// ================================
// EXPORT DATA BARANG MASUK
// ================================
async function exportBarangMasuk() {
  try {
    const supabaseUrl = process.env.VITE_SUPABASE_URL;
    const supabaseKey =
      process.env.SUPABASE_SERVICE_KEY || process.env.VITE_SUPABASE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      throw new Error(
        "VITE_SUPABASE_URL atau SUPABASE_SERVICE_KEY/VITE_SUPABASE_KEY tidak ditemukan di .env.local"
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
        .order("id", { ascending: true })
        .range(offset, offset + PAGE_SIZE - 1);

      if (error) {
        throw new Error(
          `Gagal mengambil data dari tabel ${TABLE_NAME}: ${error.message}`
        );
      }

      if (!data || data.length === 0) break;

      allData.push(...data);
      console.log(`Data halaman ini: ${data.length} | Total: ${allData.length}`);

      if (data.length < PAGE_SIZE) break;
      offset += PAGE_SIZE;
    }

    // ================================
    // 2. SIMPAN HASIL KE FILE JSON
    // ================================
    fs.writeFileSync(
      OUTPUT_FILE,
      JSON.stringify(allData, null, 2),
      "utf8"
    );

    // ================================
    // INFORMASI HASIL EXPORT
    // ================================
    console.log("\n====================================");
    console.log("EXPORT BARANG MASUK BERHASIL");
    console.log("====================================");
    console.log(`Nama tabel     : ${TABLE_NAME}`);
    console.log(`Total baris DB : ${allData.length}`);
    console.log(`ID pertama     : ${allData.length ? allData[0].id : "-"}`);
    console.log(`ID terakhir    : ${allData.length ? allData[allData.length - 1].id : "-"}`);
    console.log(`File hasil     : ${OUTPUT_FILE}`);
    console.log("====================================");
  } catch (error) {
    console.error("\nEXPORT GAGAL!");
    console.error("Pesan error:", error.message);
    process.exitCode = 1;
  }
}

// Jalankan export
exportBarangMasuk();
