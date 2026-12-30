// File: cjs/add_barang_masuk.cjs
const fs = require("node:fs");
const path = require("node:path");
const dotenv = require("dotenv");
const { createClient } = require("@supabase/supabase-js");

// Membaca konfigurasi dari .env.local (fallback .env)
const envPathLocal = path.resolve(process.cwd(), ".env.local");
const envPath = path.resolve(process.cwd(), ".env");

if (fs.existsSync(envPathLocal)) {
  dotenv.config({ path: envPathLocal });
} else {
  dotenv.config({ path: envPath });
}

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_KEY =
  process.env.SUPABASE_SERVICE_KEY ||
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.VITE_SUPABASE_KEY;

const TABLE_NAME = "barang_masuk";
const INPUT_FILE = path.join(__dirname, "add_barang_masuk.json");
const BATCH_SIZE = 100;

async function addBarangMasuk() {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    throw new Error(
      "VITE_SUPABASE_URL atau SUPABASE_SERVICE_KEY/VITE_SUPABASE_KEY tidak ditemukan di .env.local"
    );
  }

  if (!fs.existsSync(INPUT_FILE)) {
    throw new Error(`File tidak ditemukan: ${INPUT_FILE}`);
  }

  const isServiceKey =
    SUPABASE_KEY === process.env.SUPABASE_SERVICE_KEY ||
    SUPABASE_KEY === process.env.SUPABASE_SERVICE_ROLE_KEY;
  console.log("Menghubungkan ke Supabase...");
  console.log(`- Status KEY : ${isServiceKey ? "SERVICE ROLE KEY" : "ANON KEY"}`);

  const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

  const rawData = JSON.parse(fs.readFileSync(INPUT_FILE, "utf8"));
  if (!Array.isArray(rawData) || rawData.length === 0) {
    console.log("Tidak ada data di add_barang_masuk.json untuk diproses.");
    return;
  }

  console.log(`Membaca ${rawData.length} baris dari add_barang_masuk.json...`);

  // Cek ID yang sudah ada di database agar tidak duplikat
  const ids = rawData
    .map((r) => r.id)
    .filter((id) => id !== null && id !== undefined);
  const existingIds = new Set();

  for (let i = 0; i < ids.length; i += 500) {
    const chunkIds = ids.slice(i, i + 500);
    const { data: existingRows, error: checkErr } = await supabase
      .from(TABLE_NAME)
      .select("id")
      .in("id", chunkIds);

    if (checkErr) {
      throw new Error(`Gagal mengecek data existing: ${checkErr.message}`);
    }
    for (const row of existingRows || []) {
      existingIds.add(Number(row.id));
    }
  }

  const toInsert = rawData.filter((r) => !existingIds.has(Number(r.id)));
  const skipped = rawData.length - toInsert.length;

  console.log(`- Sudah ada di DB (dilewati) : ${skipped} baris`);
  console.log(`- Belum ada di DB (diinsert) : ${toInsert.length} baris`);

  if (toInsert.length === 0) {
    console.log("\n====================================");
    console.log("SEMUA DATA SUDAH ADA DI DATABASE");
    console.log("====================================");
    return;
  }

  // Hapus kolom id saat insert agar kompatibel dengan GENERATED ALWAYS AS IDENTITY
  let inserted = 0;
  for (let i = 0; i < toInsert.length; i += BATCH_SIZE) {
    const batch = toInsert.slice(i, i + BATCH_SIZE).map((row) => {
      const { id: _id, ...payload } = row;
      return payload;
    });

    const { error } = await supabase.from(TABLE_NAME).insert(batch);
    if (error) {
      throw new Error(
        `Gagal insert batch ${i + 1}-${i + batch.length}: ${error.message}`
      );
    }
    inserted += batch.length;
    console.log(`Berhasil insert: ${inserted}/${toInsert.length} baris`);
  }

  console.log("\n====================================");
  console.log("UPLOAD BARANG MASUK BERHASIL");
  console.log("====================================");
  console.log(`Total diinsert : ${inserted} baris`);
  console.log(`Total dilewati : ${skipped} baris`);
  console.log("====================================");
}

addBarangMasuk().catch((err) => {
  console.error("\nGAGAL!");
  console.error("Pesan error:", err.message);
  process.exitCode = 1;
});
