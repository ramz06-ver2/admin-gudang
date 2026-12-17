import fs from "node:fs";
import path from "node:path";

const CJS_DIR = path.resolve(__dirname, "../../cjs");

function readJsonDirRecursive(dirPath: string): any[] {
  if (!fs.existsSync(dirPath)) return [];
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  const rows: any[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      rows.push(...readJsonDirRecursive(fullPath));
    } else if (entry.isFile() && entry.name.endsWith(".json")) {
      const content = JSON.parse(fs.readFileSync(fullPath, "utf8"));
      if (Array.isArray(content)) {
        rows.push(...content);
      }
    }
  }

  return rows;
}

function loadTableSnapshot(folderName: string, legacyFileName: string): any[] {
  const folderPath = path.join(CJS_DIR, folderName);
  if (fs.existsSync(folderPath)) {
    const rows = readJsonDirRecursive(folderPath);
    return rows.sort((a, b) => Number(a?.id ?? 0) - Number(b?.id ?? 0));
  }
  const legacyPath = path.join(CJS_DIR, legacyFileName);
  if (fs.existsSync(legacyPath)) {
    return JSON.parse(fs.readFileSync(legacyPath, "utf8"));
  }
  return [];
}

export const loadCjsSpb = (): any[] => loadTableSnapshot("spb", "tabel_spb.json");
export const loadCjsPo = (): any[] => loadTableSnapshot("po", "tabel_po.json");
export const loadCjsSuratJalan = (): any[] =>
  loadTableSnapshot("surat_jalan", "tabel_surat_jalan.json");
