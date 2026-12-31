// src/features/spb/analytics-spb/utils/spbBqMatcher.ts
import { normalizeSearchText } from "../../../../shared/lib/smartSearch";
import { CANONICAL_BUILDINGS } from "../../../work-progress/constants";
import { cleanDocNo, isKeteranganBarang } from "../../spb-monitoring/suratJalanRules";

export const BQ_COVERAGE_SCHEMA_VERSION = 9;

export type MepItemCategory =
  | "OFFICE"
  | "ALAT KERJA"
  | "MATERIAL BANTU"
  | "INSTALASI"
  | "ARMATURE"
  | "MATERIAL UTAMA";

/** Klasifikasi cepat item BQ mengikuti 6 kategori resmi Monitoring Atiara sebagai fallback bila SPB belum ada/NULL. */
export const classifyBqItemCategory = (item: {
  bagian_pekerjaan?: string | null;
  jenis_pekerjaan?: string | null;
  nama_pekerjaan?: string | null;
}): MepItemCategory => {
  const bagian = String(item.bagian_pekerjaan ?? "").toLowerCase();
  const jenis = String(item.jenis_pekerjaan ?? "").toLowerCase();
  const nama = String(item.nama_pekerjaan ?? "").toLowerCase();

  // OFFICE: kebutuhan kantor/direksi keet
  if (jenis.includes("office") || nama.includes("box panel listrik temporary")) {
    return "OFFICE";
  }

  // ALAT KERJA: peralatan kerja / maintenance operasional
  if (jenis.includes("peralatan maintenance") || jenis.includes("alat kerja")) {
    return "ALAT KERJA";
  }

  // MATERIAL UTAMA: panel, peralatan utama, mesin, lift, genset
  if (
    jenis.includes("panel") ||
    jenis.includes("peralatan utama") ||
    jenis.includes("pengadaan dan pemasangan unit genset") ||
    /\b(lp|dw|hl|pl)\s*-\s*\d+/i.test(jenis)
  ) {
    return "MATERIAL UTAMA";
  }
  if (jenis.includes("listrik kolam") || jenis.includes("listrik gas")) {
    return nama.includes("panel") || nama.includes("kontrol")
      ? "MATERIAL UTAMA"
      : "INSTALASI";
  }

  // ARMATURE: lampu/saklar/stop kontak, fixture/terminal, valve, grille/diffuser, sprinkler, fire equipment
  if (
    jenis.includes("lampu") ||
    jenis.includes("saklar") ||
    jenis.includes("stop kontak") ||
    jenis.includes("fixture") ||
    jenis.includes("terminal box") ||
    jenis.includes("katup") ||
    jenis.includes("grille") ||
    jenis.includes("diffuser") ||
    jenis.includes("damper") ||
    jenis.includes("fire equipment") ||
    jenis.includes("sprinkler head") ||
    jenis.includes("safety device")
  ) {
    return "ARMATURE";
  }

  // Fallback berbasis kata kunci nama pekerjaan untuk bagian umum / pengujian
  if (bagian.includes("petir") && (nama.includes("air terminal") || nama.includes("head"))) {
    return "MATERIAL UTAMA";
  }
  if (
    /\b(panel|pompa|pump|genset|sand filter|tangki|tank|ups|amplifier|mixer|switch|headend|mcfa|mcp-fa)\b/.test(
      nama,
    ) &&
    !nama.includes("pipa") &&
    !nama.includes("kabel")
  ) {
    return "MATERIAL UTAMA";
  }
  if (
    /\b(valve|downlight|saklar|stop kontak|speaker|cctv|camera|detector|detektor|hydrant|apar|siamese|sprinkler|grille|diffuser|drain|inlet)\b/.test(
      nama,
    ) &&
    !nama.includes("pipa") &&
    !nama.includes("kabel")
  ) {
    return "ARMATURE";
  }

  // Default: infrastruktur jalur (pemipaan, kabel, ducting, rak kabel, grounding, fire stop, peredam)
  return "INSTALASI";
};

export type BqSpbDetailStatus =
  | "Datang Sesuai"
  | "Datang Lebih"
  | "Datang Kurang"
  | "Material On Site"
  | "Material PO"
  | "Belum PO"
  | "Belum Diproses"
  | "Belum SPB";

export interface RawBqItemRow {
  id: number | string;
  bangunan?: string | null;
  bagian_pekerjaan?: string | null;
  sub_bagian_pekerjaan?: string | null;
  jenis_pekerjaan?: string | null;
  sub_jenis_pekerjaan?: string | null;
  lantai?: string | null;
  nama_pekerjaan?: string | null;
  satuan?: string | null;
  qty?: number | null;
  updated_at?: string | null;
}

export interface RawSpbForBqRow {
  id: number | string;
  no_spb?: string | null;
  judul_spb?: string | null;
  tgl_spb?: string | null;
  nama_barang_spb?: string | null;
  ukuran?: string | null;
  satuan?: string | null;
  merk?: string | null;
  spesifikasi_teknis?: string | null;
  lokasi_pemasangan?: string | null;
  qty_permintaan?: number | null;
  material_datang_qty?: number | null;
  material_datang_tgl?: string | null;
  status?: string | null;
  kategori?: string | null;
  id_po?: number | string | null;
  po?: { no_po?: string | null } | Array<{ no_po?: string | null }> | null;
}

export interface RelatedSpbDocSummary {
  noSpb: string;
  judulSpb: string | null;
  itemCount: number;
  isSharedArea: boolean;
}

export interface MatchedBqItemDetail {
  bqId: number | string;
  bagianPekerjaan: string | null;
  subBagianPekerjaan: string | null;
  namaPekerjaan: string;
  jenisPekerjaan: string | null;
  subJenisPekerjaan: string | null;
  lantai: string | null;
  qty: number | null;
  satuan: string | null;
  status: "sudah_spb" | "belum_spb";
  /** Status kedatangan / pengadaan detail: Datang Sesuai, Datang Lebih, Datang Kurang, Sudah PO, Belum PO, Belum Diproses, Belum SPB. */
  matchedStatus: BqSpbDetailStatus;
  matchScore: number;
  /** Estimasi keyakinan pencocokan otomatis (0-99) untuk item ini. */
  matchConfidence: number;
  matchedSpbNo: string | null;
  matchedSpbTitle: string | null;
  matchedSpbItem: string | null;
  matchedSpbSize: string | null;
  matchedSpbUnit: string | null;
  matchedSpbCategory: string | null;
  /** Kategori item hasil klasifikasi BQ (6 kategori Monitoring Atiara) sebagai fallback bila SPB belum ada/NULL. */
  bqCategory: MepItemCategory;
  matchedQtyReq: number | null;
  matchedQtyArr: number | null;
  matchedHasPo: boolean;
  matchedArrived: boolean;
  matchedSharedArea: boolean;
}

export interface SpbGroupSummary {
  noSpb: string;
  judulSpb: string | null;
  /** Jumlah item BQ pada pekerjaan ini yang terpetakan ke dokumen SPB ini. */
  itemCount: number;
  /** Total seluruh item barang riil yang ada di dokumen SPB (noSpb, judulSpb). */
  totalDocItemCount: number;
  materialPoCount: number;
  materialOnSiteCount: number;
  isSharedArea: boolean;
}

export interface WorkSectionCoverage {
  sectionName: string;
  totalBqItems: number;
  spbCoveredItems: number;
  belumSpbItems: number;
  poCoveredItems: number;
  arrivedItems: number;
  coveragePercent: number;
  relatedSpbDocs: RelatedSpbDocSummary[];
  spbGroups: SpbGroupSummary[];
  items: MatchedBqItemDetail[];
}

export interface ZoneBqCoverageSummary {
  zoneKey: string;
  zoneName: string;
  totalBqItems: number;
  spbCoveredItems: number;
  poCoveredItems: number;
  arrivedItems: number;
  coveragePercent: number;
  sections: WorkSectionCoverage[];
}

export interface BqCoverageSnapshot {
  version: number;
  scope: "restricted" | "public";
  savedAt: number;
  fingerprint: string;
  totalBqItems: number;
  totalSpbItems: number;
  totalSpbCovered: number;
  overallCoveragePercent: number;
  /** Rata-rata estimasi akurasi pencocokan AI keseluruhan di semua area & pekerjaan (0-99%). */
  aiAccuracyPercent: number;
  zones: ZoneBqCoverageSummary[];
}

const STOPWORDS = new Set([
  "dan",
  "atau",
  "yang",
  "untuk",
  "dengan",
  "pada",
  "dari",
  "ke",
  "di",
  "ini",
  "itu",
  "dll",
  "lain",
  "lainnya",
  "lengkap",
  "termasuk",
  "sesuai",
  "gambar",
  "spesifikasi",
  "teknis",
  "pengadaan",
  "pemasangan",
  "pekerjaan",
  "instalasi",
  "material",
  "bantu",
  "type",
  "tipe",
  "merk",
  "cap",
  "kap",
  "kapasitas",
  "c/w",
  "cw",
  "panjang",
  "lebar",
  "tinggi",
  "dia",
  "diameter",
  "ukuran",
  "unit",
  "set",
  "buah",
  "bh",
  "pcs",
  "btg",
  "batang",
  "roll",
  "meter",
  "mtr",
  "ls",
  "lot",
  "no",
  "mm",
  "cm",
  "inch",
  "in",
  "std",
  "kelas",
  "class",
  "jenis",
  "plus",
  "non",
  "all",
  "baut",
  "warna",
  // Nama merk umum di SPB agar tidak mengurangi recall terhadap BQ (BQ jarang menyebut merk)
  "lokal",
  "ls",
  "belden",
  "supreme",
  "spindo",
  "yuta",
  "onda",
  "rucika",
  "supramas",
  "denji",
  "jembo",
  "extrana",
  "chint",
  "panasonic",
  "clipsal",
  "andaru",
  "lesso",
  "fkk",
  "tsp",
  "ricon",
  "duyar",
  "weflo",
  "waterco",
  "gtray",
  "gtray",
  "tekiro",
  "wd",
  "bosch",
  "makita",
  "uticon",
  "roha",
  "prohex",
  "krisbow",
  "dca",
  "tilement",
  "asialing",
  "bravoindo",
]);

/**
 * Token teknis spesifik yang cukup kuat untuk menandakan kecocokan barang
 * antara SPB dan BQ meskipun teks uraian BQ lebih panjang (mis. "UTP Cat 6 + conduit untuk instalasi camera").
 */
const HIGH_SPECIFICITY_TOKENS = new Set([
  "utp",
  "itc",
  "frc",
  "nya",
  "nym",
  "nymhy",
  "nyy",
  "n2xsy",
  "n2xseby",
  "nyfgby",
  "twisted",
  "coaxial",
  "rg6",
  "fo",
  "rj45",
  "rj11",
  "conduit",
  "ladder",
  "cage",
  "tray",
  "armaflex",
  "isolasi",
  "refnet",
  "sprinkler",
  "hydrant",
  "bcv",
  "jockey",
  "flowswitch",
  "alarmvalve",
  "watermur",
  "ballvalve",
  "gatevalve",
  "checkvalve",
  "butterflyvalve",
  "floatingvalve",
  "inbowdus",
  "mcb",
  "mccb",
  "putr",
  "putm",
  "trafo",
  "skun",
  "copperrod",
  "speaker",
  "amplifier",
]);

/**
 * Padanan diameter pipa inci <-> mm agar SPB (sering inci) cocok dengan BQ (sering mm).
 */
const DIAMETER_EQUIV_GROUPS: readonly (readonly string[])[] = [
  ["6\"", "150mm", "dn150", "o150"],
  ["4\"", "100mm", "dn100", "o100"],
  ["3\"", "80mm", "dn80", "o80"],
  ["2.5\"", "2 1/2\"", "21/2\"", "65mm", "dn65", "o65"],
  ["2\"", "50mm", "dn50", "o50"],
  ["1.5\"", "1 1/2\"", "11/2\"", "40mm", "dn40", "o40"],
  ["1.25\"", "1 1/4\"", "11/4\"", "32mm", "dn32", "o32"],
  ["1\"", "25mm", "25.4mm", "dn25", "o25"],
  ["3/4\"", "20mm", "19.1mm", "dn20", "o20"],
  ["1/2\"", "15mm", "12.7mm", "dn15", "o15"],
  ["1 3/4\"", "44.5mm"],
  ["1 5/8\"", "41.3mm", "41.28mm"],
  ["1 1/8\"", "28.6mm", "28.58mm"],
  ["7/8\"", "22.2mm", "22.22mm", "22.23mm"],
  ["5/8\"", "15.9mm", "15.88mm"],
  ["3/8\"", "9.5mm", "9.53mm"],
  ["1/4\"", "6.4mm", "6.35mm"],
];

const SIZE_CANON_MAP = new Map<string, string>();
DIAMETER_EQUIV_GROUPS.forEach((group, idx) => {
  const canon = `DIA_${idx}`;
  group.forEach((alias) => {
    SIZE_CANON_MAP.set(alias.toLowerCase(), canon);
    SIZE_CANON_MAP.set(normalizeSearchText(alias), canon);
  });
});

const ZONE_PATTERNS: ReadonlyArray<{ key: string; regex: RegExp }> = [
  { key: "tamra", regex: /\btamra\b/i },
  { key: "vanna", regex: /\bvanna\b/i },
  { key: "wellness", regex: /\bwellness\b|\bwellnes\b/i },
  { key: "royal villa", regex: /\broyal\s*villa\b|\bvilla\b/i },
  { key: "pressuite", regex: /\bpres(iden|ident|s)?\s*suite\b|\bpressuite\b/i },
  { key: "arrival", regex: /\barrival\b/i },
  { key: "genset", regex: /\bgenset\b/i },
  { key: "elevator", regex: /\belevator\b|\blift\b/i },
  { key: "site plan", regex: /\bsite\s*plan\b|\bkubuwana\b/i },
];

const SHARED_AREA_REGEX = /\ball\s*(location|unit|building|area)\b/i;

const SECTION_KEYWORDS: ReadonlyArray<{
  match: RegExp;
  sectionHint: string[];
}> = [
  {
    match: /pemadam|hydrant|sprinkler|\bpk\b|jockey|diesel\s*pump|bcv|alarm\s*valve|flow\s*switch/i,
    sectionHint: ["PEMADAM KEBAKARAN"],
  },
  {
    match: /fire\s*alarm|\bfa\b|smoke\s*detector|heat\s*detector|frc|mcfa|mcp-fa|break\s*glass/i,
    sectionHint: ["FIRE ALARM"],
  },
  {
    match: /sound\s*system|\bpa\b|speaker|amplifier|ceiling\s*speaker/i,
    sectionHint: ["SOUND SYSTEM"],
  },
  {
    match: /\bict\b|utp|itc|cat\s*6|cat\s*5e?|rj[\s-]*45|rj[\s-]*11|cctv|wifi|access\s*point|fiber|\bfo\b|iptv|patch\s*panel|data\b|kabel\s*data|telepon|telpon|pabx|rack\s*server/i,
    sectionHint: ["ICT"],
  },
  {
    match: /kabel\s*(tray|ladder|cage)|g-?tray|conduit/i,
    sectionHint: ["ELEKTRIKAL", "ICT", "FIRE ALARM", "SOUND SYSTEM"],
  },
  {
    match: /kolam\s*renang|waterco|sand\s*filter|main\s*drain|inlet\s*fitting|balancing\s*tank|pool/i,
    sectionHint: ["KOLAM RENANG"],
  },
  {
    match: /\bpond\b|kolam\s*pond/i,
    sectionHint: ["KOLAM POND", "POND"],
  },
  {
    match: /\bgas\b|lpg|tabung\s*lpg/i,
    sectionHint: ["GAS"],
  },
  {
    match: /genset/i,
    sectionHint: ["GENSET"],
  },
  {
    match: /lift|elevator/i,
    sectionHint: ["LIFT"],
  },
  {
    match: /plumbing|air\s*bersih|air\s*panas|air\s*kotor|\bppr\b|drain\s*kotor|septic/i,
    sectionHint: ["PLUMBING"],
  },
  {
    match: /\bac\b|hvac|mvac|vrf|refrigent|refrigerant|ducting|bjls|armaflex|isolasi\s*pipa|refnet|cassete|wall\s*mounted|exhaust\s*fan|pipa\s*tembaga|drain\s*ac/i,
    sectionHint: ["MVAC"],
  },
  {
    match: /elektrikal|listrik|kabel|nya|nym|nymhy|nyy|n2x|feeder|twisted|mcb|mccb|panel|putr|putm|trafo|capacitor|skun|inbow|stop\s*kontak|saklar|lampu|penangkal\s*petir|grounding|copper\s*rod|bcc/i,
    sectionHint: ["ELEKTRIKAL"],
  },
];

const SYNONYM_REPLACEMENTS: ReadonlyArray<[RegExp, string]> = [
  [/\bsch\.?\s*40\b|\bschedule\s*40\b/gi, "sch40"],
  [/\bbsp\b|\bblack\s*steel\b/gi, "bs"],
  [/\bsock\b|\bshock\b|\bsoket\b|\bsocket\b/gi, "sock"],
  [/\breduser\b/gi, "reducer"],
  [/\brefrigent\b|\brefrigerant\b/gi, "refrig"],
  [/\bpipa\s+tembaga\b|\bcopper\s+pipe\b/gi, "pipa refrig tembaga"],
  [/\bcable\b/gi, "kabel"],
  [/\bcat\s*6\b/gi, "cat6"],
  [/\bcat\s*5e?\b/gi, "cat5"],
  [/\brj[\s-]*45\b/gi, "rj45"],
  [/\brj[\s-]*11\b/gi, "rj11"],
  [/\bg-tray\b/gi, "gtray"],
  [/\bkabel\s+tray\b/gi, "kabel tray"],
  [/\bflow\s*switch\b/gi, "flowswitch"],
  [/\balarm\s*valve\b/gi, "alarmvalve"],
  [/\bball[\s-]*valve\b/gi, "ballvalve"],
  [/\bgate[\s-]*valve\b/gi, "gatevalve"],
  [/\bcheck[\s-]*valve\b/gi, "checkvalve"],
  [/\bbutterfly[\s-]*valve\b/gi, "butterflyvalve"],
  [/\bfloating[\s-]*valve\b/gi, "floatingvalve"],
  [/\bwater[\s-]*mur\b/gi, "watermur"],
  [/\bstop[\s-]*kontak\b/gi, "stopkontak"],
  [/\binbow[\s-]*dus\b/gi, "inbowdus"],
  [/\bcopper[\s-]*rod\b/gi, "copperrod"],
  [/\barm[ao]flex\b|\binsulflex\b/gi, "isolasi"],
  [/\btelepon\b|\btelpon\b|\btelephone\b/gi, "telp"],
];

/**
 * Filter item non-BQ (alat kerja, APD, perlengkapan kantor) per ITEM,
 * bukan membuang seluruh dokumen SPB — sehingga SPB campuran seperti
 * "Alat kerja, UTP & ITC" atau "AC&Alat kerja" tetap menyertakan material aslinya!
 */
const NON_BQ_ITEM_REGEX =
  /\b(helm|sepatu|safety|kacamata|sarung\s*tangan|rompi|body\s*harness|meteran|cramping|crimping|tang\b|kunci\b|obeng|gerinda|cutting\s*wheel|mata\s*bor|mesin\s*bor|stang\s*gergaji|stang\s*las|vacuum|printer|tinta|kertas|pulpen|spidol|buku|lakban|sapu|ember|terpal|tali|pancingan|track\s*pair|lamp\s*test)\b/i;

const PURE_OFFICE_TITLE_REGEX =
  /^\s*(material\s+office|office\s*&?\s*gudang|alat\s+kerja\s*(pk|&\s*sepatu\s*safety)?)\s*$/i;

export const normalizeZoneKey = (value?: string | null): string => {
  const cleaned = String(value ?? "").trim().toLowerCase();
  if (!cleaned) return "";
  for (const p of ZONE_PATTERNS) {
    if (p.regex.test(cleaned)) return p.key;
  }
  return cleaned;
};

const extractDimensionTokens = (rawText: string): Set<string> => {
  const dims = new Set<string>();
  const lower = rawText.toLowerCase().replace(/[øØ]/g, "o").replace(/,/g, ".");

  // Fraksi & inci: 2 1/2", 1-1/4", 6"
  const inchMatches =
    lower.match(/\d+(?:[\s-]+\d+\/\d+|\.\d+|\/\d+)?\s*(?:"|inch|inci|'')/g) ?? [];
  for (const m of inchMatches) {
    const clean = m
      .replace(/inch|inci|''/g, '"')
      .replace(/-/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const mapped =
      SIZE_CANON_MAP.get(clean) ?? SIZE_CANON_MAP.get(normalizeSearchText(clean));
    dims.add(mapped ?? clean);
  }

  // Diameter metrik: dia. 150 mm, Ø150, dn100, 20mm
  const mmMatches =
    lower.match(
      /(?:dia\.?\s*|dn\s*|o\s*)(\d+(?:\.\d+)?)\s*(?:mm)?|(\d+(?:\.\d+)?)\s*(?:mm2|mm)\b/g,
    ) ?? [];
  for (const m of mmMatches) {
    const normalized = m.replace(/dia\.?\s*/g, "").replace(/\s+/g, "");
    const mapped =
      SIZE_CANON_MAP.get(normalized) ??
      SIZE_CANON_MAP.get(`${normalized}mm`) ??
      SIZE_CANON_MAP.get(normalized.replace(/^o(\d+)$/, "$1mm"));
    dims.add(mapped ?? normalized);
  }

  // Ukuran kabel/tray perkalian: 3x2.5, 4x10, 400x100
  const cableMatches = lower.match(/\d+\s*x\s*\d+(?:\.\d+)?/g) ?? [];
  for (const m of cableMatches) {
    dims.add(m.replace(/\s+/g, ""));
  }

  return dims;
};

const tokenizeForMatch = (rawText: string): Set<string> => {
  let text = rawText;
  for (const [re, rep] of SYNONYM_REPLACEMENTS) {
    text = text.replace(re, ` ${rep} `);
  }
  const norm = normalizeSearchText(text);
  const tokens = new Set<string>();
  for (const t of norm.split(" ")) {
    if (!t || t.length < 2) continue;
    if (STOPWORDS.has(t)) continue;
    if (/^\d+$/.test(t)) continue;
    tokens.add(t);
  }
  return tokens;
};

const detectSpbZones = (
  row: RawSpbForBqRow,
): { zones: Set<string>; isSharedArea: boolean } => {
  const txt = `${row.judul_spb ?? ""} ${row.lokasi_pemasangan ?? ""}`;
  const zones = new Set<string>();
  for (const p of ZONE_PATTERNS) {
    if (p.regex.test(txt)) zones.add(p.key);
  }
  const isSharedArea = SHARED_AREA_REGEX.test(txt) || zones.size === 0;
  return { zones, isSharedArea };
};

const detectSpbSectionHints = (row: RawSpbForBqRow): string[] => {
  const combined = `${row.judul_spb ?? ""} ${row.nama_barang_spb ?? ""} ${row.ukuran ?? ""} ${row.spesifikasi_teknis ?? ""}`;
  const hints = new Set<string>();
  for (const rule of SECTION_KEYWORDS) {
    if (rule.match.test(combined)) {
      rule.sectionHint.forEach((h) => hints.add(h));
    }
  }
  return Array.from(hints);
};

const sectionMatchesHints = (sectionName: string, hints: string[]): boolean => {
  if (hints.length === 0) return true;
  const upper = sectionName.toUpperCase();
  return hints.some((h) => upper.includes(h));
};

const resolvePoNo = (row: RawSpbForBqRow): string | null => {
  const joined = Array.isArray(row.po) ? row.po[0] : row.po;
  return cleanDocNo(joined?.no_po) ?? (row.id_po ? String(row.id_po) : null);
};

const isNonBqSpbItem = (row: RawSpbForBqRow): boolean => {
  const name = String(row.nama_barang_spb ?? "").trim();
  if (!name) return true;
  // Jika item secara jelas adalah alat kerja / APD / alat kantor -> kecualikan
  if (NON_BQ_ITEM_REGEX.test(name)) return true;
  // Hanya buang berdasarkan judul jika judulnya murni office/gudang/alat kerja
  // dan nama barangnya tidak memuat kata kunci material proyek (UTP/ITC/Kabel/Pipa/dll).
  const hasRealMaterial =
    /\b(utp|itc|kabel|cable|pipa|conduit|valve|elbow|tee|flange|ladder|cage|tray|rj\s*45|rj\s*11|armaflex|isolasi|mcb|panel|speaker|detector|sprinkler|hydrant|pump|pompa)\b/i.test(
      name,
    );
  if (!hasRealMaterial && PURE_OFFICE_TITLE_REGEX.test(row.judul_spb ?? "")) {
    return true;
  }
  return false;
};

interface IndexedSpb {
  raw: RawSpbForBqRow;
  noSpb: string;
  judulSpb: string | null;
  zones: Set<string>;
  isSharedArea: boolean;
  sectionHints: string[];
  tokens: Set<string>;
  dims: Set<string>;
  hasPo: boolean;
  arrived: boolean;
  detailStatus: BqSpbDetailStatus;
  qtyReq: number | null;
  qtyArr: number | null;
}

const resolveSpbDetailStatus = (
  row: RawSpbForBqRow,
  hasPo: boolean,
): BqSpbDetailStatus => {
  if (row.material_datang_tgl) {
    const req = Number(row.qty_permintaan ?? 0);
    const arr = Number(row.material_datang_qty ?? 0);
    if (req > 0 && arr > 0) {
      if (arr === req) return "Datang Sesuai";
      if (arr > req) return "Datang Lebih";
      return "Datang Kurang";
    }
    return "Material On Site";
  }
  if (hasPo) return "Material PO";
  if (String(row.status ?? "").trim().toLowerCase() === "belum di proses") {
    return "Belum Diproses";
  }
  return "Belum PO";
};

const parseSpbSortParts = (noSpb: string): { num: number; suffix: string } => {
  const m = noSpb.trim().match(/^(\d+)(.*)$/);
  if (!m) {
    return { num: Number.MAX_SAFE_INTEGER, suffix: noSpb.trim().toLowerCase() };
  }
  return { num: Number(m[1]), suffix: m[2].trim().toLowerCase() };
};

export const compareSpbNumbers = (
  a: string | null,
  b: string | null,
): number => {
  if (a && !b) return -1;
  if (!a && b) return 1;
  if (!a && !b) return 0;
  const pa = parseSpbSortParts(a!);
  const pb = parseSpbSortParts(b!);
  if (pa.num !== pb.num) return pa.num - pb.num;
  return pa.suffix.localeCompare(pb.suffix);
};

interface MatchEvaluation {
  score: number;
  confidence: number;
}

const scoreBqAgainstSpb = (
  bqTokens: Set<string>,
  bqDims: Set<string>,
  spb: IndexedSpb,
  zoneKey: string,
  hasExplicitSectionHint: boolean,
): MatchEvaluation => {
  if (bqTokens.size === 0 || spb.tokens.size === 0) {
    return { score: 0, confidence: 0 };
  }

  let tokenHits = 0;
  let hasHighSpecificityHit = false;
  for (const t of bqTokens) {
    if (spb.tokens.has(t)) {
      tokenHits += 1;
      if (HIGH_SPECIFICITY_TOKENS.has(t)) {
        hasHighSpecificityHit = true;
      }
    }
  }
  if (tokenHits === 0) return { score: 0, confidence: 0 };

  // Jika keduanya punya dimensi eksplisit (mis. diameter pipa / ukuran kabel), harus ada kecocokan dimensi
  let dimHit = false;
  if (bqDims.size > 0 && spb.dims.size > 0) {
    for (const d of bqDims) {
      if (spb.dims.has(d)) {
        dimHit = true;
        break;
      }
    }
    if (!dimHit) return { score: 0, confidence: 0 };
  }

  const spbRecall = tokenHits / spb.tokens.size;
  const bqRecall = tokenHits / bqTokens.size;
  const baseScore =
    spbRecall * 0.55 +
    bqRecall * 0.4 +
    (dimHit ? 0.35 : 0) +
    (hasHighSpecificityHit ? 0.25 : 0);

  const qualifies =
    (dimHit && tokenHits >= 1) ||
    tokenHits >= 2 ||
    (hasHighSpecificityHit && tokenHits >= 1) ||
    (tokenHits === 1 && spb.tokens.size === 1 && bqTokens.size <= 3);

  if (!qualifies || baseScore < 0.4) {
    return { score: 0, confidence: 0 };
  }

  const isExactZone = spb.zones.has(zoneKey);
  const rawConfidence =
    52 +
    spbRecall * 18 +
    bqRecall * 12 +
    (dimHit ? 14 : 0) +
    (hasHighSpecificityHit ? 11 : 0) +
    (isExactZone ? 8 : 2) +
    (hasExplicitSectionHint ? 5 : 0);

  return {
    score: Math.round(baseScore * 100) + (isExactZone ? 8 : 0),
    confidence: Math.min(99, Math.max(55, Math.round(rawConfidence))),
  };
};

export const buildCoverageFingerprint = (
  bqRows: RawBqItemRow[],
  spbRows: RawSpbForBqRow[],
): string => {
  let latestBq = "";
  for (const r of bqRows) {
    if (r.updated_at && r.updated_at > latestBq) latestBq = r.updated_at;
  }
  let latestSpb = "";
  for (const r of spbRows) {
    if (r.tgl_spb && r.tgl_spb > latestSpb) latestSpb = r.tgl_spb;
  }
  return `v${BQ_COVERAGE_SCHEMA_VERSION}|bq:${bqRows.length}|spb:${spbRows.length}|bqt:${latestBq}|spbt:${latestSpb}`;
};

const roundPct = (num: number, den: number): number =>
  den <= 0 ? 0 : Math.round((num / den) * 1000) / 10;

/**
 * Menghitung pemetaan & persentase cakupan SPB terhadap seluruh item BQ
 * per zona (`bangunan`) dan per jenis pekerjaan (`bagian_pekerjaan`).
 */
export const computeBqCoverageSnapshot = ({
  bqRows,
  spbRows,
  scope,
}: {
  bqRows: RawBqItemRow[];
  spbRows: RawSpbForBqRow[];
  scope: "restricted" | "public";
}): BqCoverageSnapshot => {
  // Hitung total baris riil per dokumen SPB (no_spb, judul_spb) untuk tampilan list SPB
  const totalDocItemsByKey = new Map<string, number>();
  for (const r of spbRows) {
    if (isKeteranganBarang(r as unknown as Record<string, unknown>)) continue;
    const noSpb = cleanDocNo(r.no_spb);
    if (!noSpb) continue;
    const key = `${noSpb}::${r.judul_spb ?? ""}`;
    totalDocItemsByKey.set(key, (totalDocItemsByKey.get(key) ?? 0) + 1);
  }

  const indexedSpb: IndexedSpb[] = [];
  for (const r of spbRows) {
    if (isKeteranganBarang(r as unknown as Record<string, unknown>)) continue;
    if (isNonBqSpbItem(r)) continue;
    const noSpb = cleanDocNo(r.no_spb);
    if (!noSpb) continue;

    const { zones, isSharedArea } = detectSpbZones(r);
    const fullText = `${r.nama_barang_spb ?? ""} ${r.ukuran ?? ""} ${r.spesifikasi_teknis ?? ""} ${r.merk ?? ""}`;
    const hasPo = Boolean(resolvePoNo(r));
    const arrived = Boolean(r.material_datang_tgl);
    const qtyReqNum =
      r.qty_permintaan !== null && r.qty_permintaan !== undefined
        ? Number(r.qty_permintaan)
        : null;
    const qtyArrNum =
      r.material_datang_qty !== null && r.material_datang_qty !== undefined
        ? Number(r.material_datang_qty)
        : null;

    indexedSpb.push({
      raw: r,
      noSpb,
      judulSpb: r.judul_spb ?? null,
      zones,
      isSharedArea,
      sectionHints: detectSpbSectionHints(r),
      tokens: tokenizeForMatch(fullText),
      dims: extractDimensionTokens(fullText),
      hasPo,
      arrived,
      detailStatus: resolveSpbDetailStatus(r, hasPo),
      qtyReq: qtyReqNum !== null && Number.isFinite(qtyReqNum) ? qtyReqNum : null,
      qtyArr: qtyArrNum !== null && Number.isFinite(qtyArrNum) ? qtyArrNum : null,
    });
  }

  // Kelompokkan BQ per zone -> section
  const bqByZone = new Map<string, Map<string, RawBqItemRow[]>>();
  for (const bq of bqRows) {
    const zoneKey = normalizeZoneKey(bq.bangunan);
    if (!zoneKey) continue;
    const section = String(bq.bagian_pekerjaan ?? "LAINNYA").trim() || "LAINNYA";
    if (!bqByZone.has(zoneKey)) bqByZone.set(zoneKey, new Map());
    const secMap = bqByZone.get(zoneKey)!;
    if (!secMap.has(section)) secMap.set(section, []);
    secMap.get(section)!.push(bq);
  }

  const orderedZoneKeys = Array.from(
    new Set([
      ...CANONICAL_BUILDINGS.map((b) => b.key),
      ...Array.from(bqByZone.keys()),
    ]),
  ).filter((k) => bqByZone.has(k));

  let totalBqItems = 0;
  let totalSpbCovered = 0;
  let totalConfidenceSum = 0;
  let totalConfidenceCount = 0;

  const zones: ZoneBqCoverageSummary[] = orderedZoneKeys.map((zoneKey) => {
    const cfg = CANONICAL_BUILDINGS.find((b) => b.key === zoneKey);
    const zoneName =
      cfg?.defaultName ?? zoneKey.replace(/\b\w/g, (ch) => ch.toUpperCase());

    const secMap = bqByZone.get(zoneKey)!;
    let zoneTotal = 0;
    let zoneSpb = 0;
    let zonePo = 0;
    let zoneArrived = 0;

    const sections: WorkSectionCoverage[] = Array.from(secMap.entries()).map(
      ([sectionName, items]) => {
        const sectionSpbCandidates = indexedSpb.filter(
          (spb) =>
            sectionMatchesHints(sectionName, spb.sectionHints) &&
            (spb.zones.has(zoneKey) || spb.isSharedArea),
        );

        const docMap = new Map<string, RelatedSpbDocSummary>();
        for (const spb of sectionSpbCandidates) {
          const docKey = `${spb.noSpb}::${spb.judulSpb ?? ""}`;
          const existing = docMap.get(docKey);
          if (existing) {
            existing.itemCount += 1;
          } else {
            docMap.set(docKey, {
              noSpb: spb.noSpb,
              judulSpb: spb.judulSpb,
              itemCount: 1,
              isSharedArea: !spb.zones.has(zoneKey) && spb.isSharedArea,
            });
          }
        }

        let spbCovered = 0;
        let poCovered = 0;
        let arrivedCount = 0;

        const details: MatchedBqItemDetail[] = items.map((bq) => {
          const bqText = `${bq.nama_pekerjaan ?? ""} ${bq.jenis_pekerjaan ?? ""}`;
          const bqTokens = tokenizeForMatch(bqText);
          const bqDims = extractDimensionTokens(bqText);

          let bestSpb: IndexedSpb | null = null;
          let bestScore = 0;
          let bestConfidence = 0;

          for (const spb of sectionSpbCandidates) {
            const evalResult = scoreBqAgainstSpb(
              bqTokens,
              bqDims,
              spb,
              zoneKey,
              spb.sectionHints.length > 0,
            );
            if (evalResult.score <= 0) continue;
            if (evalResult.score > bestScore) {
              bestScore = evalResult.score;
              bestConfidence = evalResult.confidence;
              bestSpb = spb;
            }
          }

          if (bestSpb) {
            spbCovered += 1;
            if (bestSpb.hasPo) poCovered += 1;
            if (bestSpb.arrived) arrivedCount += 1;
            totalConfidenceSum += bestConfidence;
            totalConfidenceCount += 1;
          }

          return {
            bqId: bq.id,
            bagianPekerjaan: bq.bagian_pekerjaan ?? sectionName,
            subBagianPekerjaan: bq.sub_bagian_pekerjaan ?? null,
            namaPekerjaan: String(bq.nama_pekerjaan ?? "-"),
            jenisPekerjaan: bq.jenis_pekerjaan ?? null,
            subJenisPekerjaan: bq.sub_jenis_pekerjaan ?? null,
            lantai: bq.lantai ?? null,
            qty: bq.qty ?? null,
            satuan: bq.satuan ?? null,
            status: bestSpb ? "sudah_spb" : "belum_spb",
            matchedStatus: bestSpb ? bestSpb.detailStatus : "Belum SPB",
            matchScore: Math.min(100, bestScore),
            matchConfidence: bestSpb ? bestConfidence : 0,
            matchedSpbNo: bestSpb?.noSpb ?? null,
            matchedSpbTitle: bestSpb?.judulSpb ?? null,
            matchedSpbItem: bestSpb?.raw.nama_barang_spb ?? null,
            matchedSpbSize: bestSpb?.raw.ukuran ?? null,
            matchedSpbUnit: bestSpb?.raw.satuan ?? null,
            matchedSpbCategory: bestSpb?.raw.kategori ?? null,
            bqCategory: classifyBqItemCategory(bq),
            matchedQtyReq: bestSpb?.qtyReq ?? null,
            matchedQtyArr: bestSpb?.qtyArr ?? null,
            matchedHasPo: bestSpb?.hasPo ?? false,
            matchedArrived: bestSpb?.arrived ?? false,
            matchedSharedArea: bestSpb
              ? !bestSpb.zones.has(zoneKey) && bestSpb.isSharedArea
              : false,
          };
        });

        // Urutkan berdasarkan nomor SPB (natural ascending), item Belum SPB di paling bawah
        details.sort((a, b) => {
          const spbCmp = compareSpbNumbers(a.matchedSpbNo, b.matchedSpbNo);
          if (spbCmp !== 0) return spbCmp;
          return a.namaPekerjaan.localeCompare(b.namaPekerjaan);
        });

        // Kelompokkan menjadi list dokumen SPB (mis. SPB 1A, SPB 2, SPB 54)
        const groupMap = new Map<string, SpbGroupSummary>();
        for (const d of details) {
          if (d.status !== "sudah_spb" || !d.matchedSpbNo) continue;
          const gKey = `${d.matchedSpbNo}::${d.matchedSpbTitle ?? ""}`;
          const existing = groupMap.get(gKey);
          if (existing) {
            existing.itemCount += 1;
            if (d.matchedHasPo) existing.materialPoCount += 1;
            if (d.matchedArrived) existing.materialOnSiteCount += 1;
            if (d.matchedSharedArea) existing.isSharedArea = true;
          } else {
            groupMap.set(gKey, {
              noSpb: d.matchedSpbNo,
              judulSpb: d.matchedSpbTitle,
              itemCount: 1,
              totalDocItemCount: totalDocItemsByKey.get(gKey) ?? 1,
              materialPoCount: d.matchedHasPo ? 1 : 0,
              materialOnSiteCount: d.matchedArrived ? 1 : 0,
              isSharedArea: d.matchedSharedArea,
            });
          }
        }
        const spbGroups = Array.from(groupMap.values()).sort((a, b) => {
          const spbCmp = compareSpbNumbers(a.noSpb, b.noSpb);
          if (spbCmp !== 0) return spbCmp;
          return (a.judulSpb ?? "").localeCompare(b.judulSpb ?? "");
        });

        zoneTotal += items.length;
        zoneSpb += spbCovered;
        zonePo += poCovered;
        zoneArrived += arrivedCount;

        return {
          sectionName,
          totalBqItems: items.length,
          spbCoveredItems: spbCovered,
          belumSpbItems: items.length - spbCovered,
          poCoveredItems: poCovered,
          arrivedItems: arrivedCount,
          coveragePercent: roundPct(spbCovered, items.length),
          relatedSpbDocs: Array.from(docMap.values()).sort((a, b) => {
            if (a.isSharedArea !== b.isSharedArea) return a.isSharedArea ? 1 : -1;
            return b.itemCount - a.itemCount;
          }),
          spbGroups,
          items: details,
        };
      },
    );

    sections.sort((a, b) => b.totalBqItems - a.totalBqItems);

    totalBqItems += zoneTotal;
    totalSpbCovered += zoneSpb;

    return {
      zoneKey,
      zoneName,
      totalBqItems: zoneTotal,
      spbCoveredItems: zoneSpb,
      poCoveredItems: zonePo,
      arrivedItems: zoneArrived,
      coveragePercent: roundPct(zoneSpb, zoneTotal),
      sections,
    };
  });

  const aiAccuracyPercent =
    totalConfidenceCount > 0
      ? Math.round((totalConfidenceSum / totalConfidenceCount) * 10) / 10
      : 0;

  return {
    version: BQ_COVERAGE_SCHEMA_VERSION,
    scope,
    savedAt: Date.now(),
    fingerprint: buildCoverageFingerprint(bqRows, spbRows),
    totalBqItems,
    totalSpbItems: indexedSpb.length,
    totalSpbCovered,
    overallCoveragePercent: roundPct(totalSpbCovered, totalBqItems),
    aiAccuracyPercent,
    zones,
  };
};

// ─────────────────────────────────────────────────────────────────────────────
// Klasifikasi Detail Dokumen SPB terhadap BQ Area Ini vs Area/Pekerjaan Lain
// ─────────────────────────────────────────────────────────────────────────────

export type SpbItemBqCategory = "in_current_bq" | "in_other_bq" | "not_in_bq";

export interface SpbBqMatchRef {
  bqId: number | string;
  zoneKey: string;
  zoneName: string;
  sectionName: string;
  subBagianPekerjaan: string | null;
  namaPekerjaan: string;
  jenisPekerjaan: string | null;
  subJenisPekerjaan: string | null;
  lantai: string | null;
  qty: number | null;
  satuan: string | null;
  confidence: number;
}

export interface ClassifiedSpbItem {
  spbId: number | string;
  noSpb: string;
  judulSpb: string | null;
  namaBarang: string;
  ukuran: string | null;
  merk: string | null;
  spesifikasiTeknis: string | null;
  qtyPermintaan: number | null;
  qtyDatang: number | null;
  tglDatang: string | null;
  hasPo: boolean;
  arrived: boolean;
  detailStatus: BqSpbDetailStatus;
  category: SpbItemBqCategory;
  currentBqMatch: SpbBqMatchRef | null;
  otherBqMatches: SpbBqMatchRef[];
}

export interface SpbDocumentBqBreakdown {
  inCurrentBq: ClassifiedSpbItem[];
  inOtherBq: ClassifiedSpbItem[];
  notInBq: ClassifiedSpbItem[];
  totalItems: number;
}

const resolveZoneDisplayName = (zoneKey: string): string => {
  const cfg = CANONICAL_BUILDINGS.find((b) => b.key === zoneKey);
  return cfg?.defaultName ?? zoneKey.replace(/\b\w/g, (ch) => ch.toUpperCase());
};

/**
 * Mengklasifikasikan seluruh item di dalam satu dokumen SPB ke dalam 3 kategori warna:
 * 1. `in_current_bq`: Ada di BQ untuk area & pekerjaan yang sedang dilihat
 * 2. `in_other_bq`: Tidak ada di BQ area/pekerjaan ini, tetapi ada di BQ area atau pekerjaan lain
 * 3. `not_in_bq`: Tidak ada di BQ mana pun (mis. alat kerja, material bantu non-BQ, atau item baru)
 */
export const classifySpbDocumentItems = ({
  spbRows,
  bqRows,
  zoneKey,
  sectionName,
}: {
  spbRows: RawSpbForBqRow[];
  bqRows: RawBqItemRow[];
  zoneKey: string;
  sectionName?: string | null;
}): SpbDocumentBqBreakdown => {
  const targetZone = normalizeZoneKey(zoneKey);
  const targetSection = String(sectionName ?? "").trim().toUpperCase();

  // Pre-index seluruh baris BQ sekali agar cepat
  const indexedBq = bqRows
    .map((bq) => {
      const zKey = normalizeZoneKey(bq.bangunan);
      if (!zKey) return null;
      const sec = String(bq.bagian_pekerjaan ?? "LAINNYA").trim() || "LAINNYA";
      const bqText = `${bq.nama_pekerjaan ?? ""} ${bq.jenis_pekerjaan ?? ""}`;
      return {
        raw: bq,
        zoneKey: zKey,
        zoneName: resolveZoneDisplayName(zKey),
        sectionName: sec,
        sectionUpper: sec.toUpperCase(),
        tokens: tokenizeForMatch(bqText),
        dims: extractDimensionTokens(bqText),
      };
    })
    .filter((v): v is NonNullable<typeof v> => v !== null);

  const inCurrentBq: ClassifiedSpbItem[] = [];
  const inOtherBq: ClassifiedSpbItem[] = [];
  const notInBq: ClassifiedSpbItem[] = [];

  for (const r of spbRows) {
    if (isKeteranganBarang(r as unknown as Record<string, unknown>)) continue;
    const noSpb = cleanDocNo(r.no_spb) ?? "-";
    const hasPo = Boolean(resolvePoNo(r));
    const arrived = Boolean(r.material_datang_tgl);
    const detailStatus = resolveSpbDetailStatus(r, hasPo);
    const qtyReqNum =
      r.qty_permintaan !== null && r.qty_permintaan !== undefined
        ? Number(r.qty_permintaan)
        : null;
    const qtyArrNum =
      r.material_datang_qty !== null && r.material_datang_qty !== undefined
        ? Number(r.material_datang_qty)
        : null;

    const fullText = `${r.nama_barang_spb ?? ""} ${r.ukuran ?? ""} ${r.spesifikasi_teknis ?? ""} ${r.merk ?? ""}`;
    const { zones, isSharedArea } = detectSpbZones(r);
    const indexedSpb: IndexedSpb = {
      raw: r,
      noSpb,
      judulSpb: r.judul_spb ?? null,
      zones,
      isSharedArea,
      sectionHints: detectSpbSectionHints(r),
      tokens: tokenizeForMatch(fullText),
      dims: extractDimensionTokens(fullText),
      hasPo,
      arrived,
      detailStatus,
      qtyReq: qtyReqNum !== null && Number.isFinite(qtyReqNum) ? qtyReqNum : null,
      qtyArr: qtyArrNum !== null && Number.isFinite(qtyArrNum) ? qtyArrNum : null,
    };

    const nonBqTool = isNonBqSpbItem(r);

    let bestCurrent: { score: number; ref: SpbBqMatchRef } | null = null;
    const bestOtherByGroup = new Map<string, { score: number; ref: SpbBqMatchRef }>();

    if (!nonBqTool) {
      for (const bq of indexedBq) {
        if (!sectionMatchesHints(bq.sectionName, indexedSpb.sectionHints)) {
          continue;
        }
        const evalResult = scoreBqAgainstSpb(
          bq.tokens,
          bq.dims,
          indexedSpb,
          bq.zoneKey,
          indexedSpb.sectionHints.length > 0,
        );
        if (evalResult.score <= 0) continue;

        const isCurrentZone = bq.zoneKey === targetZone;
        const isCurrentSection =
          !targetSection || bq.sectionUpper === targetSection;

        const ref: SpbBqMatchRef = {
          bqId: bq.raw.id,
          zoneKey: bq.zoneKey,
          zoneName: bq.zoneName,
          sectionName: bq.sectionName,
          subBagianPekerjaan: bq.raw.sub_bagian_pekerjaan ?? null,
          namaPekerjaan: String(bq.raw.nama_pekerjaan ?? "-"),
          jenisPekerjaan: bq.raw.jenis_pekerjaan ?? null,
          subJenisPekerjaan: bq.raw.sub_jenis_pekerjaan ?? null,
          lantai: bq.raw.lantai ?? null,
          qty: bq.raw.qty ?? null,
          satuan: bq.raw.satuan ?? null,
          confidence: evalResult.confidence,
        };

        if (isCurrentZone && isCurrentSection) {
          if (!bestCurrent || evalResult.score > bestCurrent.score) {
            bestCurrent = { score: evalResult.score, ref };
          }
        } else {
          const groupKey = `${bq.zoneKey}::${bq.sectionUpper}`;
          const prev = bestOtherByGroup.get(groupKey);
          if (!prev || evalResult.score > prev.score) {
            bestOtherByGroup.set(groupKey, { score: evalResult.score, ref });
          }
        }
      }
    }

    const otherMatches = Array.from(bestOtherByGroup.values())
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.ref);

    const category: SpbItemBqCategory = bestCurrent
      ? "in_current_bq"
      : otherMatches.length > 0
        ? "in_other_bq"
        : "not_in_bq";

    const classified: ClassifiedSpbItem = {
      spbId: r.id,
      noSpb,
      judulSpb: r.judul_spb ?? null,
      namaBarang: String(r.nama_barang_spb ?? "-"),
      ukuran: r.ukuran ?? null,
      merk: r.merk ?? null,
      spesifikasiTeknis: r.spesifikasi_teknis ?? null,
      qtyPermintaan: indexedSpb.qtyReq,
      qtyDatang: indexedSpb.qtyArr,
      tglDatang: r.material_datang_tgl ?? null,
      hasPo,
      arrived,
      detailStatus,
      category,
      currentBqMatch: bestCurrent?.ref ?? null,
      otherBqMatches: otherMatches.slice(0, 6),
    };

    if (category === "in_current_bq") {
      inCurrentBq.push(classified);
    } else if (category === "in_other_bq") {
      inOtherBq.push(classified);
    } else {
      notInBq.push(classified);
    }
  }

  return {
    inCurrentBq,
    inOtherBq,
    notInBq,
    totalItems: inCurrentBq.length + inOtherBq.length + notInBq.length,
  };
};
