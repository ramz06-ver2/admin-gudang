// File: cjs/upload_pekerjaan.cjs

const fs = require("node:fs");
const path = require("node:path");
const dotenv = require("dotenv");
const { createClient } = require("@supabase/supabase-js");

// ========================================
// 1. KONFIGURASI ENV
// ========================================
const ROOT_DIR = path.join(__dirname, "..");

dotenv.config({
  path: path.join(ROOT_DIR, ".env"),
});

dotenv.config({
  path: path.join(ROOT_DIR, ".env.local"),
  override: false,
});

const SUPABASE_URL =
  process.env.VITE_SUPABASE_URL ||
  process.env.SUPABASE_URL;

const SUPABASE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_SERVICE_KEY ||
  process.env.SUPABASE_SECRET_KEY ||
  process.env.VITE_SUPABASE_ANON_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  process.env.VITE_SUPABASE_KEY ||
  process.env.SUPABASE_KEY;

// ========================================
// 2. KONFIGURASI UPLOAD
// ========================================
const TABLE_NAME = "progress_pekerjaan";
const JSON_DIR = path.join(__dirname, "add_pekerjaan");
const ERROR_LOG_FILE = path.join(__dirname, "upload_pekerjaan_errors.json");
const CHUNK_SIZE = 100;

const JSON_FILES = [
  "add_pekerjaan_arrival.json",
  "add_pekerjaan_elevator.json",
  "add_pekerjaan_genset.json",
  "add_pekerjaan_pressuite.json",
  "add_pekerjaan_royal_villa.json",
  "add_pekerjaan_site_plan.json",
  "add_pekerjaan_tamra.json",
  "add_pekerjaan_vanna.json",
  "add_pekerjaan_wellness.json",
];

const args = process.argv.slice(2);
const DRY_RUN = args.includes("--dry-run");

// ========================================
// 3. SANITASI BARIS UNTUK TIPE & CONSTRAINT DB
// ========================================
function sanitizeRowForDb(row) {
  const sanitized = { ...row };
  const notes = [];

  if (sanitized.keterangan) {
    notes.push(String(sanitized.keterangan));
  }

  let hargaNote = null;
  if (typeof sanitized.harga_satuan === "string") {
    hargaNote = sanitized.harga_satuan.trim();
    if (hargaNote) {
      notes.push(`Harga: ${hargaNote}`);
    }
    sanitized.harga_satuan = 0;
  } else if (
    typeof sanitized.harga_satuan !== "number" ||
    !Number.isFinite(sanitized.harga_satuan)
  ) {
    sanitized.harga_satuan = 0;
  }

  if (typeof sanitized.total === "string") {
    const totalNote = sanitized.total.trim();
    if (totalNote && totalNote.toLowerCase() !== (hargaNote || "").toLowerCase()) {
      notes.push(`Total: ${totalNote}`);
    }
    sanitized.total = 0;
  } else if (
    typeof sanitized.total !== "number" ||
    !Number.isFinite(sanitized.total)
  ) {
    sanitized.total = 0;
  }

  if (typeof sanitized.qty !== "number" || !Number.isFinite(sanitized.qty)) {
    sanitized.qty = 0;
  }

  if (!sanitized.satuan || String(sanitized.satuan).trim() === "") {
    sanitized.satuan = "-";
  }

  sanitized.keterangan = notes.length > 0 ? notes.join("; ") : null;
  return sanitized;
}

// ========================================
// 4. FUNGSI UPLOAD SATU BARIS (FALLBACK)
// ========================================
async function uploadSingleRow(supabase, fileName, row, rowNumber) {
  const { error } = await supabase
    .from(TABLE_NAME)
    .upsert([row], { onConflict: "id" });

  if (error) {
    return {
      success: false,
      file: fileName,
      rowNumber,
      id: row.id ?? null,
      bangunan: row.bangunan ?? null,
      nama_pekerjaan: row.nama_pekerjaan ?? null,
      code: error.code || null,
      message: error.message,
      details: error.details || null,
      hint: error.hint || null,
    };
  }

  return {
    success: true,
    file: fileName,
    rowNumber,
    id: row.id ?? null,
  };
}

// ========================================
// 4. BACA & VALIDASI SEMUA FILE JSON
// ========================================
function loadAndValidateAllFiles() {
  const datasets = [];
  const seenIds = new Set();
  let totalRows = 0;

  for (const fileName of JSON_FILES) {
    const filePath = path.join(JSON_DIR, fileName);

    if (!fs.existsSync(filePath)) {
      throw new Error(`File tidak ditemukan: ${filePath}`);
    }

    const raw = fs.readFileSync(filePath, "utf8");
    const rows = JSON.parse(raw);

    if (!Array.isArray(rows)) {
      throw new Error(`Format ${fileName} harus berupa array objek.`);
    }

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      if (row === null || typeof row !== "object" || Array.isArray(row)) {
        throw new Error(`${fileName} baris ke-${i + 1} bukan objek valid.`);
      }
      if (typeof row.id !== "number") {
        throw new Error(`${fileName} baris ke-${i + 1} tidak memiliki id numerik.`);
      }
      if (seenIds.has(row.id)) {
        throw new Error(`Duplikat id=${row.id} ditemukan di ${fileName} baris ke-${i + 1}.`);
      }
      seenIds.add(row.id);
    }

    datasets.push({ fileName, rows });
    totalRows += rows.length;
  }

  return { datasets, totalRows };
}

// ========================================
// 5. FUNGSI UTAMA
// ========================================
async function uploadPekerjaan() {
  try {
    const isServiceKey =
      Boolean(SUPABASE_KEY) &&
      (SUPABASE_KEY === process.env.SUPABASE_SERVICE_ROLE_KEY ||
        SUPABASE_KEY === process.env.SUPABASE_SERVICE_KEY ||
        SUPABASE_KEY === process.env.SUPABASE_SECRET_KEY);

    console.log("========================================");
    console.log("     UPLOAD DATA PROGRESS PEKERJAAN");
    console.log("========================================");
    console.log(`Supabase : ${SUPABASE_URL || "(belum diset)"}`);
    console.log(`Key      : ${isServiceKey ? "SERVICE ROLE KEY" : "ANON/PUBLIC KEY"}`);
    console.log(`Tabel    : ${TABLE_NAME}`);
    console.log(`Folder   : ${JSON_DIR}`);
    console.log(`Mode     : ${DRY_RUN ? "DRY RUN (tanpa upload)" : "LIVE UPLOAD"}`);
    console.log("========================================\n");

    const { datasets, totalRows } = loadAndValidateAllFiles();

    console.log(`Validasi 9 file JSON berhasil. Total data siap upload: ${totalRows} baris.\n`);
    for (const { fileName, rows } of datasets) {
      const firstId = rows[0]?.id ?? "-";
      const lastId = rows[rows.length - 1]?.id ?? "-";
      console.log(`  - ${fileName.padEnd(32)} : ${String(rows.length).padStart(4)} baris (id ${firstId}..${lastId})`);
    }
    console.log("");

    if (DRY_RUN) {
      console.log("[DRY RUN] Selesai. Tidak ada data yang dikirim ke database.");
      return;
    }

    if (!SUPABASE_URL || !SUPABASE_KEY) {
      throw new Error(
        "Supabase URL atau Key tidak ditemukan. Periksa file .env atau .env.local di folder utama proyek."
      );
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

    let successCount = 0;
    let failedCount = 0;
    const failedRows = [];

    for (const { fileName, rows } of datasets) {
      console.log(`\n>>> Memproses ${fileName} (${rows.length} baris)...`);

      for (let i = 0; i < rows.length; i += CHUNK_SIZE) {
        const chunk = rows.slice(i, i + CHUNK_SIZE).map(sanitizeRowForDb);
        const startRow = i + 1;
        const endRow = i + chunk.length;

        const { error } = await supabase
          .from(TABLE_NAME)
          .upsert(chunk, { onConflict: "id" });

        if (!error) {
          successCount += chunk.length;
          console.log(
            `  [SUCCESS] ${fileName} baris ${startRow}-${endRow} (${chunk.length} baris)`
          );
          continue;
        }

        console.error(
          `  [BATCH ERROR] ${fileName} baris ${startRow}-${endRow} gagal: ${error.message}`
        );
        console.log(
          `  [RETRY] Mencoba upload baris ${startRow}-${endRow} satu per satu...`
        );

        for (let j = 0; j < chunk.length; j++) {
          const row = chunk[j];
          const rowNumber = startRow + j;
          const result = await uploadSingleRow(supabase, fileName, row, rowNumber);

          if (result.success) {
            successCount++;
          } else {
            failedCount++;
            failedRows.push(result);
            console.error(
              `    [FAILED] ${fileName} baris ${rowNumber} | id=${result.id} | ${result.message}`
            );
          }
        }
      }
    }

    console.log("\n========================================");
    console.log("           RINGKASAN UPLOAD");
    console.log("========================================");
    console.log(`Total data : ${totalRows}`);
    console.log(`Berhasil   : ${successCount}`);
    console.log(`Gagal      : ${failedCount}`);
    console.log("========================================");

    if (failedRows.length > 0) {
      fs.writeFileSync(
        ERROR_LOG_FILE,
        JSON.stringify(failedRows, null, 2) + "\n",
        "utf8"
      );
      console.error(`\nDetail error disimpan ke: ${ERROR_LOG_FILE}`);
      process.exitCode = 1;
    } else if (fs.existsSync(ERROR_LOG_FILE)) {
      fs.unlinkSync(ERROR_LOG_FILE);
    }
  } catch (err) {
    console.error("\n[FATAL ERROR]", err.message);
    process.exit(1);
  }
}

uploadPekerjaan();
