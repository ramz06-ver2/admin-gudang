// src/shared/lib/smartSearch.ts

export type SearchFieldValue = string | number | null | undefined;

export interface SmartSuggestionItem {
  key: string;
  value: string;
  title: string;
  size?: string | null;
  subtitle?: string | null;
  badge?: string | null;
  badgeColor?: string;
  score: number;
}

export interface BuildSmartSuggestionsOptions<T> {
  items: T[];
  query: string;
  getFields: (item: T) => SearchFieldValue[];
  getValue: (item: T) => string;
  getTitle: (item: T) => string;
  getSize?: (item: T) => string | null | undefined;
  getSubtitle?: (item: T) => string | null | undefined;
  getBadge?: (item: T) => string | null | undefined;
  getBadgeColor?: (item: T) => string | undefined;
  getKey?: (item: T) => string;
  limit?: number;
  showOnEmpty?: boolean;
}

/**
 * Menormalkan teks pencarian gudang agar pencarian gabungan nama + ukuran + merk/spesifikasi
 * bekerja luwes (misal: "pipa bs 6...", "pipa bs 6 inch", "3 x 2.5 mm", "pipa conduit andaru").
 */
export const normalizeSearchText = (input: SearchFieldValue): string => {
  if (input === null || input === undefined) return "";

  let text = String(input)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  // Normalisasi simbol pangkat & tanda kutip ukuran (inci)
  text = text
    .replace(/[²]/g, "2")
    .replace(/[³]/g, "3")
    .replace(/[“”″]/g, '"')
    .replace(/''/g, '"')
    .replace(/[‘’′]/g, "'")
    .replace(/[øØ]/g, " ")
    .replace(/[×]/g, "x");

  // Koma desimal di antara angka (mis. 2,5 -> 2.5)
  text = text.replace(/(\d),(\d)/g, "$1.$2");

  // Normalisasi spasi di sekitar perkalian ukuran (mis. "3 x 2.5" -> "3x2.5")
  text = text.replace(/(\d)\s*x\s*(\d)/g, "$1x$2");

  // Normalisasi satuan inci: "6 inch", "6 in", "6 inci", '6 "' -> '6"'
  text = text.replace(
    /(\d+(?:[./]\d+)?)\s*(?:"|inch|inci|inc|in\b)/g,
    '$1"',
  );

  // Normalisasi satuan metrik & teknis yang sering dipisah spasi: "20 mm" -> "20mm"
  text = text.replace(
    /(\d+(?:[./]\d+)?)\s*(mm2|mm|cm|mtr|meter|m|kg|gr|g|ltr|liter|l|watt|w|amp|a|volt|v|kva|kv|btu|pk|hp|bar|psi|pcs|btg|roll|set|bh|sak|dus|dos|box|pack|unit|ls)\b/g,
    "$1$2",
  );

  // Hapus titik yang tidak berada di antara dua angka (mis. "6..." -> "6 ")
  text = text.replace(/(?<!\d)\.+|\.(?!\d)/g, " ");

  // Ganti pemisah non-alfanumerik (kecuali titik desimal, garis miring pecahan, dan tanda inci ")
  text = text.replace(/[^a-z0-9./"]+/g, " ");

  return text.replace(/\s+/g, " ").trim();
};

/**
 * Memecah query pencarian menjadi token-token bersih.
 */
export const tokenizeQuery = (query: string): string[] => {
  const normalized = normalizeSearchText(query);
  if (!normalized) return [];
  return normalized.split(" ").filter(Boolean);
};

const combineNormalizedFields = (fields: SearchFieldValue[]): {
  primary: string;
  combined: string;
  primaryWords: string[];
  allWords: string[];
} => {
  const normalizedFields = fields
    .map((f) => normalizeSearchText(f))
    .filter(Boolean);
  const primary = normalizedFields[0] ?? "";
  const combined = normalizedFields.join(" ");
  const primaryWords = primary ? primary.split(" ") : [];
  const allWords = combined ? combined.split(" ") : [];
  return { primary, combined, primaryWords, allWords };
};

/**
 * Mengecek apakah seluruh token query cocok terhadap gabungan field
 * (nama barang, ukuran, spesifikasi, merk, kode, nomor dokumen, dll).
 */
export const matchesSmartQuery = (
  fields: SearchFieldValue[],
  query: string,
): boolean => {
  const tokens = tokenizeQuery(query);
  if (tokens.length === 0) return true;

  const { combined } = combineNormalizedFields(fields);
  if (!combined) return false;

  return tokens.every((token) => combined.includes(token));
};

/**
 * Memberikan skor relevansi untuk pengurutan saran autocomplete.
 * Mengembalikan 0 jika tidak semua token query cocok.
 */
export const scoreSmartMatch = (
  fields: SearchFieldValue[],
  query: string,
): number => {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return 1;

  const tokens = normalizedQuery.split(" ").filter(Boolean);
  if (tokens.length === 0) return 1;

  const { primary, combined, primaryWords, allWords } =
    combineNormalizedFields(fields);
  if (!combined) return 0;

  if (!tokens.every((token) => combined.includes(token))) {
    return 0;
  }

  let score = 10;

  if (primary === normalizedQuery || combined === normalizedQuery) {
    score += 1000;
  } else if (primary.startsWith(normalizedQuery)) {
    score += 500;
  } else if (combined.startsWith(normalizedQuery)) {
    score += 360;
  } else if (combined.includes(normalizedQuery)) {
    score += 260;
  }

  for (const token of tokens) {
    const exactPrimary = primaryWords.some((w) => w === token);
    const exactAny = exactPrimary || allWords.some((w) => w === token);

    if (exactPrimary) {
      score += 110;
    } else if (exactAny) {
      score += 85;
    } else if (primaryWords.some((w) => w.startsWith(token))) {
      score += 75;
    } else if (allWords.some((w) => w.startsWith(token))) {
      score += 55;
    } else {
      score += 25;
    }
  }

  // Sedikit bonus untuk hasil yang lebih ringkas / spesifik ketika skor imbang
  score += Math.max(0, 30 - Math.min(30, Math.floor(combined.length / 4)));

  return score;
};

/**
 * Menyusun daftar saran autocomplete yang terurut berdasarkan relevansi dan bebas duplikat.
 */
export const buildSmartSuggestions = <T>({
  items,
  query,
  getFields,
  getValue,
  getTitle,
  getSize,
  getSubtitle,
  getBadge,
  getBadgeColor,
  getKey,
  limit = 12,
  showOnEmpty = false,
}: BuildSmartSuggestionsOptions<T>): SmartSuggestionItem[] => {
  const hasQuery = tokenizeQuery(query).length > 0;
  if (!hasQuery && !showOnEmpty) return [];

  const deduped = new Map<string, SmartSuggestionItem>();

  for (let idx = 0; idx < items.length; idx += 1) {
    const item = items[idx];
    const score = hasQuery ? scoreSmartMatch(getFields(item), query) : 1;
    if (score <= 0) continue;

    const value = getValue(item).trim();
    if (!value) continue;

    const dedupeKey = normalizeSearchText(value) || value.toLowerCase();
    const existing = deduped.get(dedupeKey);
    if (existing && existing.score >= score) continue;

    deduped.set(dedupeKey, {
      key: getKey ? getKey(item) : `${dedupeKey}-${idx}`,
      value,
      title: getTitle(item),
      size: getSize?.(item) ?? null,
      subtitle: getSubtitle?.(item) ?? null,
      badge: getBadge?.(item) ?? null,
      badgeColor: getBadgeColor?.(item),
      score,
    });
  }

  return Array.from(deduped.values())
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.title.localeCompare(b.title, "id");
    })
    .slice(0, limit);
};

/**
 * Membangun string value gabungan bersih (Nama + Ukuran + Spesifikasi)
 * untuk diisikan ketika pengguna memilih saran autocomplete.
 */
export const composeSmartSearchValue = (
  ...parts: SearchFieldValue[]
): string => {
  const seen = new Set<string>();
  const cleaned: string[] = [];

  for (const part of parts) {
    if (part === null || part === undefined) continue;
    const trimmed = String(part).trim();
    if (!trimmed) continue;
    const norm = normalizeSearchText(trimmed);
    if (!norm || seen.has(norm)) continue;
    seen.add(norm);
    cleaned.push(trimmed);
  }

  return cleaned.join(" ");
};
