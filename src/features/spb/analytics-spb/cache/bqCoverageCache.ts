// src/features/spb/analytics-spb/cache/bqCoverageCache.ts
//
// Arsitektur cache 2-tier best-practice untuk metadata cakupan SPB <-> BQ:
// - L1 Memory Cache (akses 0ms selama sesi berjalan)
// - L2 IndexedDB (asinkron, non-blocking, kapasitas besar, tahan refresh halaman)
// - TTL + Stale-While-Revalidate + Singleflight request deduplication
// - Isolasi per hak akses (public vs restricted)
// - BroadcastChannel untuk invalidasi lintas tab secara otomatis
import { supabaseClient } from "../../../../shared/lib/supabaseClient";
import { TABLES } from "../../../../shared/lib/constants";
import { canViewRestrictedSpb, filterVisibleSpbRows } from "../../spb-monitoring/accessRules";
import { fetchAllRows } from "../../spb-monitoring/api";
import {
  BQ_COVERAGE_SCHEMA_VERSION,
  computeBqCoverageSnapshot,
  type BqCoverageSnapshot,
  type RawBqItemRow,
  type RawSpbForBqRow,
} from "../utils/spbBqMatcher";

export type CacheSource = "memory" | "indexeddb" | "network";
type CacheScope = "restricted" | "public";

export interface BqCoverageCacheResult {
  snapshot: BqCoverageSnapshot;
  source: CacheSource;
  isStale: boolean;
}

const DB_NAME = "admin-gudang-metadata-cache";
const DB_VERSION = 1;
const STORE_NAME = "bq_coverage_snapshots";
const BROADCAST_CHANNEL_NAME = "admin-gudang-bq-coverage-cache";
const SNAPSHOT_SCHEMA_VERSION = BQ_COVERAGE_SCHEMA_VERSION;
export const BQ_COVERAGE_TTL_MS = 10 * 60 * 1000; // 10 menit

const memoryCache = new Map<CacheScope, BqCoverageSnapshot>();
const inflightRequests = new Map<CacheScope, Promise<BqCoverageSnapshot>>();

const cacheKey = (scope: CacheScope) =>
  `bq-coverage:v${SNAPSHOT_SCHEMA_VERSION}:${scope}`;

// ─────────────────────────────────────────────────────────────────────────────
// IndexedDB helpers (graceful fallback bila tidak tersedia di environment)
// ─────────────────────────────────────────────────────────────────────────────
const hasIndexedDb = (): boolean =>
  typeof window !== "undefined" && typeof window.indexedDB !== "undefined";

const openMetadataDb = (): Promise<IDBDatabase | null> => {
  if (!hasIndexedDb()) return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
};

const readFromIndexedDb = async (
  scope: CacheScope,
): Promise<BqCoverageSnapshot | null> => {
  const db = await openMetadataDb();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(cacheKey(scope));
      req.onsuccess = () => {
        const val = req.result as BqCoverageSnapshot | undefined;
        if (
          val &&
          val.version === SNAPSHOT_SCHEMA_VERSION &&
          val.scope === scope &&
          Array.isArray(val.zones)
        ) {
          resolve(val);
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
      tx.oncomplete = () => db.close();
    } catch {
      db.close();
      resolve(null);
    }
  });
};

const writeToIndexedDb = async (snapshot: BqCoverageSnapshot): Promise<void> => {
  const db = await openMetadataDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(snapshot, cacheKey(snapshot.scope));
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
};

const deleteFromIndexedDb = async (scope: CacheScope): Promise<void> => {
  const db = await openMetadataDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(cacheKey(scope));
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// Cross-tab BroadcastChannel invalidation
// ─────────────────────────────────────────────────────────────────────────────
let channel: BroadcastChannel | null = null;
const getChannel = (): BroadcastChannel | null => {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") {
    return null;
  }
  if (!channel) {
    channel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
    channel.onmessage = (event) => {
      if (event.data?.type === "INVALIDATE") {
        memoryCache.clear();
      }
    };
  }
  return channel;
};

const isFresh = (snapshot: BqCoverageSnapshot): boolean =>
  Date.now() - snapshot.savedAt < BQ_COVERAGE_TTL_MS;

export const fetchBqRows = async (signal?: AbortSignal): Promise<RawBqItemRow[]> => {
  const pageSize = 1000;
  const all: RawBqItemRow[] = [];
  let from = 0;

  for (let guard = 0; guard < 50; guard += 1) {
    if (signal?.aborted) {
      throw new DOMException("Request dibatalkan", "AbortError");
    }
    const baseQuery = supabaseClient
      .from(TABLES.workProgress)
      .select(
        "id, bangunan, bagian_pekerjaan, sub_bagian_pekerjaan, jenis_pekerjaan, sub_jenis_pekerjaan, lantai, nama_pekerjaan, satuan, qty, updated_at",
      );
    const hasRange = typeof baseQuery?.range === "function";
    const { data, error } = hasRange
      ? await baseQuery.range(from, from + pageSize - 1)
      : await baseQuery;

    if (error) throw error;
    const rows = (data as RawBqItemRow[] | null) ?? [];
    all.push(...rows);
    if (!hasRange || rows.length < pageSize) break;
    from += pageSize;
  }

  return all;
};

const buildFreshSnapshot = async (
  canView: boolean,
  signal?: AbortSignal,
): Promise<BqCoverageSnapshot> => {
  const [bqRows, rawSpbRows] = await Promise.all([
    fetchBqRows(signal),
    fetchAllRows(
      TABLES.spb,
      `id, no_spb, judul_spb, tgl_spb, nama_barang_spb, ukuran, satuan, merk,
       spesifikasi_teknis, lokasi_pemasangan, qty_permintaan,
       material_datang_qty, material_datang_tgl, status, kategori, id_po,
       po:po!id_po (no_po)`,
      signal,
    ),
  ]);

  const visibleSpbRows = filterVisibleSpbRows(
    rawSpbRows as RawSpbForBqRow[],
    canView,
  ) as RawSpbForBqRow[];

  return computeBqCoverageSnapshot({
    bqRows,
    spbRows: visibleSpbRows,
    scope: canView ? "restricted" : "public",
  });
};

/**
 * Mengambil snapshot metadata cakupan SPB <-> BQ melalui cache 2-tier (L1 Memory -> L2 IndexedDB -> Network).
 */
export const getBqCoverageSnapshot = async (
  opts: {
    force?: boolean;
    canViewRestricted?: boolean;
    signal?: AbortSignal;
  } = {},
): Promise<BqCoverageCacheResult> => {
  getChannel();
  const canView = opts.canViewRestricted ?? canViewRestrictedSpb();
  const scope: CacheScope = canView ? "restricted" : "public";

  if (!canView) {
    memoryCache.delete("restricted");
    void deleteFromIndexedDb("restricted");
  }

  if (!opts.force) {
    const l1 = memoryCache.get(scope);
    if (l1 && isFresh(l1)) {
      return { snapshot: l1, source: "memory", isStale: false };
    }

    const l2 = await readFromIndexedDb(scope);
    if (l2) {
      memoryCache.set(scope, l2);
      if (isFresh(l2)) {
        return { snapshot: l2, source: "indexeddb", isStale: false };
      }
      // Stale-while-revalidate: kembalikan data lama sembari memperbarui di latar belakang
      if (!inflightRequests.has(scope)) {
        void refreshSnapshotInBackground(canView, scope);
      }
      return { snapshot: l2, source: "indexeddb", isStale: true };
    }
  }

  const existing = inflightRequests.get(scope);
  if (existing) {
    const snapshot = await existing;
    return { snapshot, source: "network", isStale: false };
  }

  const job = buildFreshSnapshot(canView, opts.signal)
    .then(async (snapshot) => {
      // Jangan mengunci cache kosong (mis. RLS belum dibuka) agar langsung segar setelah akses tersedia.
      if (snapshot.totalBqItems > 0) {
        memoryCache.set(scope, snapshot);
        await writeToIndexedDb(snapshot);
      }
      return snapshot;
    })
    .finally(() => {
      inflightRequests.delete(scope);
    });

  inflightRequests.set(scope, job);
  try {
    const snapshot = await job;
    return { snapshot, source: "network", isStale: false };
  } catch (err) {
    const fallback = memoryCache.get(scope) ?? (await readFromIndexedDb(scope));
    if (fallback) {
      return { snapshot: fallback, source: "indexeddb", isStale: true };
    }
    throw err;
  }
};

const refreshSnapshotInBackground = async (
  canView: boolean,
  scope: CacheScope,
): Promise<void> => {
  const job = buildFreshSnapshot(canView)
    .then(async (snapshot) => {
      memoryCache.set(scope, snapshot);
      await writeToIndexedDb(snapshot);
      return snapshot;
    })
    .catch(() => memoryCache.get(scope) as BqCoverageSnapshot)
    .finally(() => {
      inflightRequests.delete(scope);
    });
  inflightRequests.set(scope, job);
  await job;
};

/**
 * Menghapus seluruh cache metadata SPB <-> BQ (L1 Memory + L2 IndexedDB + tab lain).
 */
export const invalidateBqCoverageCache = (): void => {
  memoryCache.clear();
  inflightRequests.clear();
  void deleteFromIndexedDb("public");
  void deleteFromIndexedDb("restricted");
  try {
    getChannel()?.postMessage({ type: "INVALIDATE", at: Date.now() });
  } catch {
    // abaikan jika BroadcastChannel tidak aktif
  }
};
