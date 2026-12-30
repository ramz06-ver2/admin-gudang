import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { supabaseClient } from "../../shared/lib/supabaseClient";
import { TABLES } from "../../shared/lib/constants";
import { USE_MOCK } from "../../shared/lib/config";
import { QUERY_KEYS, STALE_TIMES } from "../../shared/lib/queryKeys";
import { getMockDashboardStats } from "../../mocks/dashboard";
import type { DashboardStats } from "../../shared/types";

export interface UseDashboardStatsResult {
  stats: DashboardStats;
  isLoading: boolean;
  refetch: () => void;
}

interface ProductStockRow {
  stok: number | null;
}

interface StockEntryRow {
  jumlah_barang_masuk: number | null;
  tanggal_pengiriman?: string | null;
}

interface SuratJalanInboundRow {
  jumlah?: number | null;
  material_datang_qty?: number | null;
  tanggal_surat_jalan?: string | null;
  material_datang_tgl?: string | null;
}

interface StockExitRow {
  jumlah_barang_keluar: number | null;
  created_at?: string | null;
}

const PAGE_SIZE = 1000;

const EMPTY_STATS: DashboardStats = {
  totalProducts: 0,
  totalStock: 0,
  todayInbound: 0,
  todayOutbound: 0,
  inbound30Days: 0,
  outbound30Days: 0,
};

/**
 * Mengambil bagian tanggal YYYY-MM-DD dari string tanggal/ISO.
 */
export const extractDateKey = (value: string | null | undefined): string | null => {
  if (!value) return null;
  const trimmed = String(value).trim();
  const match = trimmed.match(/^(\d{4}-\d{2}-\d{2})/);
  if (match) return match[1];
  const parsed = dayjs(trimmed);
  return parsed.isValid() ? parsed.format("YYYY-MM-DD") : null;
};

const toSafeNumber = (value: number | null | undefined): number => {
  const num = Number(value ?? 0);
  return Number.isFinite(num) ? num : 0;
};

/**
 * Menghitung total barang masuk 30 hari terakhir & hari ini.
 * Menggunakan tabel `barang_masuk` sebagai sumber utama, dan otomatis
 * fallback ke `surat_jalan` jika `barang_masuk` kosong (mis. dibatasi RLS
 * untuk pengguna publik/anon atau belum disinkronkan).
 */
export const computeInboundTotals = (
  barangMasukRows: StockEntryRow[],
  suratJalanRows: SuratJalanInboundRow[],
  start30Date: string,
  today: string,
): { inbound30Days: number; todayInbound: number } => {
  const bmInRange = barangMasukRows.filter((row) => {
    const dateKey = extractDateKey(row.tanggal_pengiriman);
    return dateKey !== null && dateKey >= start30Date && dateKey <= today;
  });

  if (bmInRange.length > 0) {
    const inbound30Days = bmInRange.reduce(
      (sum, row) => sum + toSafeNumber(row.jumlah_barang_masuk),
      0,
    );
    const todayInbound = bmInRange.reduce((sum, row) => {
      const dateKey = extractDateKey(row.tanggal_pengiriman);
      return dateKey === today
        ? sum + toSafeNumber(row.jumlah_barang_masuk)
        : sum;
    }, 0);
    return { inbound30Days, todayInbound };
  }

  let inbound30Days = 0;
  let todayInbound = 0;

  for (const row of suratJalanRows) {
    const dateKey = extractDateKey(
      row.material_datang_tgl ?? row.tanggal_surat_jalan,
    );
    if (!dateKey || dateKey < start30Date || dateKey > today) continue;

    const qty = toSafeNumber(row.material_datang_qty ?? row.jumlah);
    inbound30Days += qty;
    if (dateKey === today) {
      todayInbound += qty;
    }
  }

  return { inbound30Days, todayInbound };
};

async function fetchAllRows<T>(table: string, select: string): Promise<T[]> {
  const all: T[] = [];
  let from = 0;

  for (let guard = 0; guard < 50; guard += 1) {
    const baseQuery = supabaseClient.from(table).select(select);
    const hasRange = typeof baseQuery?.range === "function";
    const { data, error } = hasRange
      ? await baseQuery.range(from, from + PAGE_SIZE - 1)
      : await baseQuery;

    if (error) throw error;
    const rows = (data as T[] | null) ?? [];
    all.push(...rows);
    if (!hasRange || rows.length < PAGE_SIZE) break;
    from += PAGE_SIZE;
  }

  return all;
}

export const useDashboardStats = (): UseDashboardStatsResult => {
  const query = useQuery<DashboardStats, Error, DashboardStats>({
    queryKey: QUERY_KEYS.dashboardStats,
    staleTime: STALE_TIMES.DASHBOARD_STATS,
    refetchInterval: USE_MOCK ? false : 60_000,
    queryFn: async (): Promise<DashboardStats> => {
      if (USE_MOCK) {
        await new Promise((r) => setTimeout(r, 300));
        const mock = getMockDashboardStats();
        return {
          ...mock,
          inbound30Days: mock.todayInbound,
          outbound30Days: mock.todayOutbound,
        };
      }

      const today = dayjs().format("YYYY-MM-DD");
      const start30Date = dayjs().subtract(29, "day").format("YYYY-MM-DD");
      const start30Iso = dayjs().subtract(29, "day").startOf("day").toISOString();
      const endOfDayIso = dayjs().endOf("day").toISOString();

      const [productsRows, inboundRes, outboundRes] = await Promise.all([
        fetchAllRows<ProductStockRow>(TABLES.products, "stok"),
        supabaseClient
          .from(TABLES.stockEntries)
          .select("jumlah_barang_masuk, tanggal_pengiriman")
          .gte("tanggal_pengiriman", start30Date)
          .lte("tanggal_pengiriman", today),
        supabaseClient
          .from(TABLES.stockExits)
          .select("jumlah_barang_keluar, created_at")
          .gte("created_at", start30Iso)
          .lte("created_at", endOfDayIso),
      ]);

      if (outboundRes.error) throw outboundRes.error;

      const inboundRows: StockEntryRow[] = inboundRes.error
        ? []
        : ((inboundRes.data as StockEntryRow[] | null) ?? []);

      let suratJalanRows: SuratJalanInboundRow[] = [];
      if (inboundRows.length === 0) {
        try {
          suratJalanRows = await fetchAllRows<SuratJalanInboundRow>(
            TABLES.suratJalan,
            "jumlah, material_datang_qty, tanggal_surat_jalan, material_datang_tgl",
          );
        } catch {
          if (inboundRes.error) throw inboundRes.error;
        }
      }

      const totalProducts = productsRows.length;
      const totalStock = productsRows.reduce(
        (sum, p) => sum + toSafeNumber(p.stok),
        0,
      );

      const { inbound30Days, todayInbound } = computeInboundTotals(
        inboundRows,
        suratJalanRows,
        start30Date,
        today,
      );

      const outboundRows = (outboundRes.data as StockExitRow[] | null) ?? [];
      const startOfDayIso = dayjs().startOf("day").toISOString();
      const outbound30Days = outboundRows.reduce(
        (sum, exit) => sum + toSafeNumber(exit.jumlah_barang_keluar),
        0,
      );
      const todayOutbound = outboundRows.reduce(
        (sum, exit) =>
          exit.created_at && exit.created_at >= startOfDayIso
            ? sum + toSafeNumber(exit.jumlah_barang_keluar)
            : sum,
        0,
      );

      return {
        totalProducts,
        totalStock,
        todayInbound,
        todayOutbound,
        inbound30Days,
        outbound30Days,
      };
    },
  });

  return {
    stats: query.data ?? EMPTY_STATS,
    isLoading: query.isLoading,
    refetch: query.refetch,
  };
};
