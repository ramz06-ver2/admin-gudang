// src/features/spb/api.ts
import { supabaseClient } from "../../../shared/lib/supabaseClient";
import { TABLES } from "../../../shared/lib/constants";
import { requirePermission } from "../../../shared/lib/authGuard";
import { AppHttpError } from "../../../shared/lib/httpError";
import { appQueryClient } from "../../../shared/lib/queryClient";
import { invalidateOnMutation } from "../../../shared/lib/queryKeys";
import type { SPBItemDetail } from "../../../shared/types";
import { invalidateSpbStatusCache } from "../shared/spbStatusCache";
import { canViewRestrictedSpb, filterVisibleSpbRows, isRestrictedSpbStatus } from "./accessRules";
import { cleanDocNo, hasValue, isIgnoredSuratJalan } from "./suratJalanRules";
import type { MonitoringDetailItem } from "./types";
import {
  mapPoRow,
  mapSinglePoItem,
  mapSingleSjItem,
  mapSingleSpbItem,
  mapSjRow,
  mapSpbRow,
  sortById,
  unique,
  unwrap,
  type Row,
} from "./utils/mapDetailRows";
import {
  buildPoOverrideKey,
  buildSpbOverrideKey,
  saveTitleOverride,
} from "./utils/titleOverrides";

const PAGE_SIZE = 1000;

const SPB_SELECT = `*, po:po!id_po (no_po, tanggal_po, source_file)`;
const SJ_SELECT = `*, spb:spb!id_spb (no_spb, judul_spb, source_file, qty_permintaan), po:po!id_po (no_po, source_file)`;

const createAbortError = () =>
  typeof DOMException !== "undefined"
    ? new DOMException("Request dibatalkan", "AbortError")
    : Object.assign(new Error("Request dibatalkan"), { name: "AbortError" });

export const fetchAllRows = async (
  table: string,
  select: string,
  signal?: AbortSignal,
): Promise<any[]> => {
  const all: any[] = [];
  let from = 0;

  for (let guard = 0; guard < 100; guard += 1) {
    if (signal?.aborted) {
      throw createAbortError();
    }

    let query: any = supabaseClient
      .from(table)
      .select(select)
      .range(from, from + PAGE_SIZE - 1);

    if (signal && typeof query?.abortSignal === "function") {
      query = query.abortSignal(signal);
    }

    const { data, error } = await query;
    if (signal?.aborted) {
      throw createAbortError();
    }
    if (error) throw error;

    const rows = (data as any[]) ?? [];
    all.push(...rows);
    if (rows.length < PAGE_SIZE) break;

    from += PAGE_SIZE;
  }

  return all;
};

export const fetchMonitoringRawData = async (signal?: AbortSignal) => {
  const [allSpbData, poData, sjData] = await Promise.all([
    fetchAllRows(
      "spb",
      `id, no_spb, judul_spb, tgl_spb, material_datang_tgl, id_po,
       qty_permintaan, material_datang_qty, nama_barang_spb, ukuran, merk,
       spesifikasi_teknis, status, source_file,
       po:po!id_po (no_po, tanggal_po)`,
      signal,
    ),
    fetchAllRows(
      "po",
      `id, no_po, judul_po, tanggal_po, id_spb, material_datang_tgl,
       material_datang_qty, nama_barang_po, nama_supplier, source_file`,
      signal,
    ),
    fetchAllRows(
      "surat_jalan",
      `id, no_surat_jalan, id_spb, id_po, nama_barang, ukuran, spesifikasi,
       jumlah, satuan, tanggal_surat_jalan, material_datang_tgl,
       material_datang_qty, material_datang_satuan,
       spb:spb!id_spb (no_spb, judul_spb, tgl_spb, qty_permintaan, material_datang_tgl),
       po:po!id_po (no_po, tanggal_po, material_datang_tgl)`,
      signal,
    ),
  ]);

  return { allSpbData, poData, sjData };
};

export const updateDocumentTitle = async (
  type: "spb" | "po",
  docNo: string,
  newTitle: string,
  originalTitle?: string | null,
): Promise<void> => {
  requirePermission("edit_data", `Edit judul ${type.toUpperCase()}`);
  const trimmed = newTitle.trim();

  if (type === "spb") {
    saveTitleOverride(buildSpbOverrideKey(docNo, originalTitle), trimmed);
    let q = supabaseClient
      .from("spb")
      .update({ judul_spb: trimmed })
      .eq("no_spb", docNo);
    if (originalTitle) q = q.eq("judul_spb", originalTitle);
    const { error } = await q;
    if (error) throw error;
  } else {
    saveTitleOverride(buildPoOverrideKey(docNo), trimmed);
    const { error } = await supabaseClient
      .from("po")
      .update({ judul_po: trimmed })
      .eq("no_po", docNo);
    if (error) throw error;
  }

  await invalidateOnMutation(appQueryClient, "spb-update", () => {
    invalidateSpbStatusCache();
  });
};

/**
 * Validasi baris SPB agar di card/detail Monitoring SPB hanya muncul data
 * dari tabel `spb` dengan `no_spb` yang sesuai:
 * - Jika ada data bukan dari tabel `spb` (mis. `surat_jalan` atau `po`) -> lempar AppHttpError(409).
 * - Jika ada data dari nomor SPB lain (meskipun judulnya sama) -> lempar AppHttpError(409).
 *
 * Catatan domain (lihat AGENTS.md):
 * Satu `no_spb` SAH memiliki lebih dari satu `judul_spb` berbeda (contoh: SPB 95).
 * Pemisahan per judul dilakukan melalui filter `(no_spb, judul_spb)`, BUKAN dianggap error.
 */
export const validateStrictSpbRows = (
  rows: Row[],
  spbNo: string,
  judulSpb: string | null = null,
): void => {
  const expectedNo = cleanDocNo(spbNo);
  const expectedTitle = cleanDocNo(judulSpb);

  for (const row of rows) {
    if (row.sumber && row.sumber !== "spb") {
      throw new AppHttpError(
        409,
        `Data tidak konsisten: Ditemukan data bukan dari tabel SPB (sumber: ${row.sumber}) pada SPB ${spbNo}.`,
        { context: "validateStrictSpbRows", code: "SPB_INVALID_SOURCE" },
      );
    }

    const rowNo = cleanDocNo(row.no_spb);
    const rowTitle = cleanDocNo(row.judul_spb);

    // Jika data berasal dari nomor SPB lain (termasuk yang judulnya sama)
    if (rowNo !== expectedNo) {
      if (expectedTitle && rowTitle === expectedTitle) {
        throw new AppHttpError(
          409,
          `Data tidak konsisten: Ditemukan data dari nomor SPB lain (${row.no_spb ?? "-"}) dengan judul yang sama ("${row.judul_spb ?? judulSpb}").`,
          { context: "validateStrictSpbRows", code: "SPB_NUMBER_MISMATCH" },
        );
      }
      throw new AppHttpError(
        409,
        `Data tidak konsisten: Ditemukan data dari nomor SPB lain (${row.no_spb ?? "-"}) pada SPB ${spbNo}.`,
        { context: "validateStrictSpbRows", code: "SPB_NUMBER_MISMATCH" },
      );
    }
  }
};

/**
 * Menyaring baris SPB berdasarkan judul yang diminta tanpa menolak nomor SPB
 * yang sah memiliki beberapa judul berbeda di database.
 */
export const filterSpbRowsByTitle = (
  rows: Row[],
  judulSpb: string | null = null,
): Row[] => {
  const expectedTitle = cleanDocNo(judulSpb);
  if (!expectedTitle) return rows;

  const nonEmptyTitles = new Set(
    rows.map((r) => cleanDocNo(r.judul_spb)).filter((t): t is string => !!t),
  );
  const allowNullFallback =
    nonEmptyTitles.size === 1 && nonEmptyTitles.has(expectedTitle);

  return rows.filter((r) => {
    const rowTitle = cleanDocNo(r.judul_spb);
    if (rowTitle === expectedTitle) return true;
    return allowNullFallback && !rowTitle;
  });
};

const fetchLinkedSuratJalanForSpbRows = async (
  spbRows: Row[],
  poBySpbId: Map<string, Row>,
): Promise<{ sjById: Map<string, Row>; sjBySpbId: Map<string, Row> }> => {
  const sjById = new Map<string, Row>();
  const sjBySpbId = new Map<string, Row>();

  const spbIds = unique(spbRows.map((r) => r.id).filter(hasValue));
  if (spbIds.length === 0) return { sjById, sjBySpbId };

  const ingestRows = (rows: Row[]) => {
    for (const sj of rows) {
      if (isIgnoredSuratJalan(sj.no_surat_jalan)) continue;
      if (hasValue(sj.id)) sjById.set(String(sj.id), sj);
      if (hasValue(sj.id_spb)) {
        const key = String(sj.id_spb);
        const existing = sjBySpbId.get(key);
        if (!existing || (!existing.source_file && sj.source_file)) {
          sjBySpbId.set(key, sj);
        }
      }
    }
  };

  try {
    const bySpbRes = await supabaseClient
      .from("surat_jalan")
      .select("id, no_surat_jalan, id_spb, id_po, source_file")
      .in("id_spb", spbIds);
    if (bySpbRes && !bySpbRes.error && Array.isArray(bySpbRes.data)) {
      ingestRows(bySpbRes.data as Row[]);
    }
  } catch {
    // Abaikan jika mock tidak menyediakan tabel surat_jalan
  }

  const directSjIds = unique(
    [
      ...spbRows.map((r) => r.id_surat_jalan),
      ...Array.from(poBySpbId.values()).map((p) => p.id_surat_jalan),
    ]
      .filter(hasValue)
      .filter((id) => !sjById.has(String(id))),
  );

  if (directSjIds.length > 0) {
    try {
      const byIdRes = await supabaseClient
        .from("surat_jalan")
        .select("id, no_surat_jalan, id_spb, id_po, source_file")
        .in("id", directSjIds);
      if (byIdRes && !byIdRes.error && Array.isArray(byIdRes.data)) {
        ingestRows(byIdRes.data as Row[]);
      }
    } catch {
      // Abaikan fallback error non-kritis
    }
  }

  return { sjById, sjBySpbId };
};

const fetchLinkedSuratJalanForSingleItem = async (params: {
  idSuratJalan?: unknown;
  idSpb?: unknown;
  idPo?: unknown;
}): Promise<Row | null> => {
  const pickValid = (rows: Row[]): Row | null => {
    const valid = rows.filter(
      (r) => cleanDocNo(r.no_surat_jalan) && !isIgnoredSuratJalan(r.no_surat_jalan),
    );
    if (valid.length === 0) return null;
    return valid.find((r) => Boolean(r.source_file)) ?? valid[0];
  };

  if (hasValue(params.idSuratJalan)) {
    try {
      const res = await supabaseClient
        .from("surat_jalan")
        .select("id, no_surat_jalan, source_file")
        .eq("id", params.idSuratJalan)
        .single();
      if (res && !res.error && res.data) {
        const picked = pickValid([res.data as Row]);
        if (picked) return picked;
      }
    } catch {
      // Lanjut ke fallback berikutnya
    }
  }

  if (hasValue(params.idSpb)) {
    try {
      const res = await supabaseClient
        .from("surat_jalan")
        .select("id, no_surat_jalan, source_file")
        .eq("id_spb", params.idSpb);
      if (res && !res.error && Array.isArray(res.data)) {
        const picked = pickValid(res.data as Row[]);
        if (picked) return picked;
      }
    } catch {
      // Lanjut ke fallback berikutnya
    }
  }

  if (hasValue(params.idPo)) {
    try {
      const res = await supabaseClient
        .from("surat_jalan")
        .select("id, no_surat_jalan, source_file")
        .eq("id_po", params.idPo);
      if (res && !res.error && Array.isArray(res.data)) {
        const picked = pickValid(res.data as Row[]);
        if (picked) return picked;
      }
    } catch {
      // Abaikan fallback error non-kritis
    }
  }

  return null;
};

/**
 * Mengambil daftar barang detail berdasarkan nomor SPB (dan judul SPB jika diberikan).
 * Hanya mengembalikan baris dari tabel `spb` dengan `no_spb` (dan `judul_spb`) yang cocok,
 * disertai metadata PO & Surat Jalan terkait (tanpa menggandakan baris).
 */
export const fetchDetailBySpb = async (
  spbNo: string,
  judulSpb: string | null = null,
  canViewRestricted = false,
): Promise<MonitoringDetailItem[]> => {
  // 1. Ambil semua baris dengan no_spb tersebut dari tabel spb
  const spbQuery = supabaseClient
    .from("spb")
    .select(SPB_SELECT)
    .eq("no_spb", spbNo);

  const allSpbRows = sortById(unwrap(await spbQuery));

  // 2. Validasi asal tabel & kecocokan nomor SPB (multi-judul pada no_spb yang sama diperbolehkan)
  validateStrictSpbRows(allSpbRows, spbNo, judulSpb);

  // 3. Filter berdasarkan judul yang diminta (jika ada)
  const spbRows = filterSpbRowsByTitle(allSpbRows, judulSpb);

  const filteredSpbRows = filterVisibleSpbRows(spbRows, canViewRestricted);
  if (filteredSpbRows.length === 0) return [];

  const spbIds = filteredSpbRows.map((r) => r.id);

  const poRes = await supabaseClient
    .from("po")
    .select("id, no_po, tanggal_po, id_spb, id_surat_jalan, source_file")
    .in("id_spb", spbIds);

  const poBySpbId = new Map<string, Row>();
  unwrap(poRes).forEach((p) => {
    const key = String(p.id_spb);
    if (cleanDocNo(p.no_po) && !poBySpbId.has(key)) poBySpbId.set(key, p);
  });

  const { sjById, sjBySpbId } = await fetchLinkedSuratJalanForSpbRows(
    filteredSpbRows,
    poBySpbId,
  );

  return filteredSpbRows.map((r) => {
    const fallbackPo = poBySpbId.get(String(r.id)) ?? null;
    const linkedSj =
      (hasValue(r.id_surat_jalan) ? sjById.get(String(r.id_surat_jalan)) : null) ??
      sjBySpbId.get(String(r.id)) ??
      (hasValue(fallbackPo?.id_surat_jalan)
        ? sjById.get(String(fallbackPo?.id_surat_jalan))
        : null) ??
      null;
    return mapSpbRow(r, fallbackPo, linkedSj);
  });
};

/**
 * Mengambil daftar barang detail berdasarkan nomor PO.
 */
export const fetchDetailByPo = async (
  poNo: string,
): Promise<MonitoringDetailItem[]> => {
  const poRows = sortById(
    unwrap(await supabaseClient.from("po").select("*").eq("no_po", poNo)),
  );
  if (poRows.length === 0) return [];

  const poIds = poRows.map((p) => p.id);
  const parentSpbIds = unique(poRows.map((p) => p.id_spb).filter(hasValue));

  const [parentSpbRes, spbPointingRes, sjRes] = await Promise.all([
    parentSpbIds.length > 0
      ? supabaseClient.from("spb").select("id").in("id", parentSpbIds)
      : Promise.resolve({ data: [], error: null }),
    supabaseClient.from("spb").select("id, id_po").in("id_po", poIds),
    supabaseClient
      .from("surat_jalan")
      .select(SJ_SELECT)
      .in("id_po", poIds)
      .is("id_spb", null),
  ]);

  const existingParentSpb = new Set(
    unwrap(parentSpbRes).map((s) => String(s.id)),
  );
  const poIdsUsedBySpb = new Set(
    unwrap(spbPointingRes).map((s) => String(s.id_po)),
  );

  const isLinkedToSpb = (p: Row) =>
    (hasValue(p.id_spb) && existingParentSpb.has(String(p.id_spb))) ||
    poIdsUsedBySpb.has(String(p.id));

  const rawSjRows = sortById(unwrap(sjRes)).filter(
    (sj) => !isIgnoredSuratJalan(sj.no_surat_jalan),
  );
  const sjById = new Map<string, Row>();
  const sjByPoId = new Map<string, Row>();
  rawSjRows.forEach((sj) => {
    if (hasValue(sj.id)) sjById.set(String(sj.id), sj);
    if (hasValue(sj.id_po) && !sjByPoId.has(String(sj.id_po))) {
      sjByPoId.set(String(sj.id_po), sj);
    }
  });

  const missingPoSjIds = unique(
    poRows
      .filter((p) => !isLinkedToSpb(p))
      .map((p) => p.id_surat_jalan)
      .filter(hasValue)
      .filter((id) => !sjById.has(String(id))),
  );
  if (missingPoSjIds.length > 0) {
    try {
      const extraSjRes = await supabaseClient
        .from("surat_jalan")
        .select("id, no_surat_jalan, id_po, source_file")
        .in("id", missingPoSjIds);
      if (extraSjRes && !extraSjRes.error && Array.isArray(extraSjRes.data)) {
        (extraSjRes.data as Row[]).forEach((sj) => {
          if (!isIgnoredSuratJalan(sj.no_surat_jalan) && hasValue(sj.id)) {
            sjById.set(String(sj.id), sj);
          }
        });
      }
    } catch {
      // Abaikan fallback error non-kritis
    }
  }

  const poItems = poRows
    .filter((p) => !isLinkedToSpb(p))
    .map((p) => {
      const linkedSj =
        (hasValue(p.id_surat_jalan) ? sjById.get(String(p.id_surat_jalan)) : null) ??
        sjByPoId.get(String(p.id)) ??
        null;
      return mapPoRow(p, linkedSj);
    });
  const sjItems = rawSjRows.map(mapSjRow);

  return [...poItems, ...sjItems];
};

/**
 * Mengambil daftar barang detail berdasarkan nomor Surat Jalan murni.
 */
export const fetchDetailBySuratJalan = async (
  sjNo: string,
): Promise<MonitoringDetailItem[]> => {
  if (isIgnoredSuratJalan(sjNo)) return [];

  const rows = unwrap(
    await supabaseClient
      .from("surat_jalan")
      .select(SJ_SELECT)
      .eq("no_surat_jalan", sjNo)
      .is("id_spb", null)
      .is("id_po", null),
  );

  return sortById(rows).map(mapSjRow);
};

/**
 * Mengambil rincian satu barang berdasarkan ID dan tipe sumber ("spb" | "po" | "sj").
 */
export const fetchSingleItemById = async (
  id: string,
  type: string,
): Promise<SPBItemDetail | null> => {
  if (type === "po") {
    const { data, error } = await supabaseClient
      .from("po")
      .select(`*, spb:spb!id_spb (qty_permintaan)`)
      .eq("id", id)
      .single();
    if (error) throw error;
    if (!data) return null;
    const dataSj = await fetchLinkedSuratJalanForSingleItem({
      idSuratJalan: data.id_surat_jalan,
      idSpb: data.id_spb,
      idPo: data.id,
    });
    return mapSinglePoItem(data, dataSj);
  }

  if (type === "sj") {
    const { data, error } = await supabaseClient
      .from("surat_jalan")
      .select(
        `*, spb:spb!id_spb (no_spb, tgl_spb, source_file, qty_permintaan), po:po!id_po (no_po, tanggal_po, nama_supplier, source_file)`,
      )
      .eq("id", id)
      .single();
    if (error) throw error;
    if (!data) return null;
    return mapSingleSjItem(data);
  }

  const { data, error } = await supabaseClient
    .from(TABLES.spb)
    .select(`*, po (id, no_po, tanggal_po, nama_supplier, id_surat_jalan, source_file)`)
    .eq("id", id)
    .single();

  if (error) throw error;
  if (!data) return null;

  if (isRestrictedSpbStatus(data.status) && !canViewRestrictedSpb()) {
    return null;
  }

  let dataPo = Array.isArray(data.po) ? data.po[0] : data.po;

  if (!dataPo && data.id) {
    try {
      const fallbackRes = await supabaseClient
        .from("po")
        .select("id, no_po, tanggal_po, nama_supplier, id_surat_jalan, source_file")
        .eq("id_spb", data.id)
        .single();
      if (fallbackRes?.data) {
        dataPo = fallbackRes.data;
      }
    } catch {
      // ignore fallback error
    }
  }

  const dataSj = await fetchLinkedSuratJalanForSingleItem({
    idSuratJalan: data.id_surat_jalan ?? dataPo?.id_surat_jalan,
    idSpb: data.id,
    idPo: dataPo?.id ?? data.id_po,
  });

  return mapSingleSpbItem(data, dataPo, dataSj);
};