import * as XLSX from "xlsx";
import { supabaseClient } from "../../shared/lib/supabaseClient";
import { TABLES } from "../../shared/lib/constants";
import { WORK_PROGRESS_STORAGE_KEY } from "./constants";
import type {
  BuildingZone,
  FinalAccountSummary,
  WorkProgressOverridesMap,
  WorkProgressRow,
} from "./types";

const PAGE_SIZE = 1000;
const MAX_PAGES = 50;

const createAbortError = () =>
  typeof DOMException !== "undefined"
    ? new DOMException("Request dibatalkan", "AbortError")
    : Object.assign(new Error("Request dibatalkan"), { name: "AbortError" });

function normalizeRow(raw: Record<string, unknown>): WorkProgressRow {
  return {
    id: Number(raw.id ?? 0),
    kode: typeof raw.kode === "string" ? raw.kode : null,
    bangunan: String(raw.bangunan ?? "").trim(),
    bagian_pekerjaan: String(raw.bagian_pekerjaan ?? "").trim(),
    sub_bagian_pekerjaan:
      typeof raw.sub_bagian_pekerjaan === "string"
        ? raw.sub_bagian_pekerjaan
        : null,
    jenis_pekerjaan: String(raw.jenis_pekerjaan ?? "").trim(),
    sub_jenis_pekerjaan:
      typeof raw.sub_jenis_pekerjaan === "string"
        ? raw.sub_jenis_pekerjaan
        : null,
    lantai: typeof raw.lantai === "string" ? raw.lantai : null,
    nama_pekerjaan: String(raw.nama_pekerjaan ?? "").trim(),
    keterangan: typeof raw.keterangan === "string" ? raw.keterangan : null,
    satuan: typeof raw.satuan === "string" ? raw.satuan : "-",
    qty: Number.isFinite(Number(raw.qty)) ? Number(raw.qty) : 0,
    harga_satuan: Number.isFinite(Number(raw.harga_satuan))
      ? Number(raw.harga_satuan)
      : 0,
    total: Number.isFinite(Number(raw.total)) ? Number(raw.total) : 0,
    progress:
      raw.progress !== undefined && raw.progress !== null && Number.isFinite(Number(raw.progress))
        ? Number(raw.progress)
        : null,
  };
}

/**
 * Fetches all rows from `progress_pekerjaan` in paginated 1,000-row batches
 * to avoid PostgREST's default single-response row limit.
 */
export async function fetchAllWorkProgressRows(
  signal?: AbortSignal,
): Promise<WorkProgressRow[]> {
  const allRows: WorkProgressRow[] = [];
  let from = 0;

  for (let page = 0; page < MAX_PAGES; page += 1) {
    if (signal?.aborted) {
      throw createAbortError();
    }

    let query: any = supabaseClient
      .from(TABLES.workProgress)
      .select("*")
      .order("id", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);

    if (signal && typeof query?.abortSignal === "function") {
      query = query.abortSignal(signal);
    }

    const { data, error } = await query;

    if (signal?.aborted) {
      throw createAbortError();
    }
    if (error) {
      throw new Error(error.message || "Gagal memuat data progress pekerjaan");
    }

    const batch = ((data as Record<string, unknown>[] | null) ?? []).map(
      normalizeRow,
    );
    allRows.push(...batch);

    if (batch.length < PAGE_SIZE) {
      break;
    }

    from += PAGE_SIZE;
  }

  return allRows;
}

export function readWorkProgressOverrides(): WorkProgressOverridesMap {
  try {
    if (typeof window === "undefined") return {};
    const raw = window.localStorage.getItem(WORK_PROGRESS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as WorkProgressOverridesMap)
      : {};
  } catch {
    return {};
  }
}

export function saveWorkProgressOverrides(
  overrides: WorkProgressOverridesMap,
): void {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(
      WORK_PROGRESS_STORAGE_KEY,
      JSON.stringify(overrides),
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function clearWorkProgressOverrides(): void {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(WORK_PROGRESS_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function exportFinalAccountWorkbook(
  zones: BuildingZone[],
  summary: FinalAccountSummary,
): void {
  const zoneRows = [...zones]
    .sort((a, b) => b.progress - a.progress)
    .map((zone, index) => ({
      No: index + 1,
      "Zona / Bangunan": zone.name,
      "Jumlah Item BQ": zone.itemCount,
      "Progress (%)": zone.progress,
      "Nilai BQ (Rp)": zone.totalBudget,
      "Estimasi Realisasi (Rp)": zone.realizedValue,
      "Sisa Nilai (Rp)": Math.max(0, zone.totalBudget - zone.realizedValue),
    }));

  zoneRows.push({
    No: zoneRows.length + 1,
    "Zona / Bangunan": "TOTAL FINAL ACCOUNT",
    "Jumlah Item BQ": summary.totalItems,
    "Progress (%)": summary.weightedProgress,
    "Nilai BQ (Rp)": summary.totalBudget,
    "Estimasi Realisasi (Rp)": summary.totalRealized,
    "Sisa Nilai (Rp)": summary.remainingBudget,
  });

  const workbook = XLSX.utils.book_new();
  const sheet = XLSX.utils.json_to_sheet(zoneRows);
  XLSX.utils.book_append_sheet(workbook, sheet, "Final Account");
  XLSX.writeFile(workbook, "final-account-progress-pekerjaan.xlsx");
}
