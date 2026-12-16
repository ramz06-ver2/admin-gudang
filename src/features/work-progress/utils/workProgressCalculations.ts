import { CANONICAL_BUILDINGS, FALLBACK_ZONE_THEME } from "../constants";
import type {
  BuildingZone,
  FinalAccountSummary,
  WorkDivisionSummary,
  WorkProgressOverridesMap,
  WorkProgressRow,
  ZonePosition,
  ZoneStatusInfo,
} from "../types";

export function clampProgress(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function normalizeBuildingKey(value: string | null | undefined): string {
  return String(value ?? "")
    .trim()
    .toLowerCase();
}

export function formatBuildingDisplayName(key: string): string {
  const canonical = CANONICAL_BUILDINGS.find((b) => b.key === key);
  if (canonical) return canonical.defaultName;

  return key
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function getZoneStatus(progress: number): ZoneStatusInfo {
  const safe = clampProgress(progress);
  if (safe >= 100) {
    return { label: "Selesai", color: "#34d399", tagColor: "success" };
  }
  if (safe >= 85) {
    return { label: "Hampir Selesai", color: "#34d399", tagColor: "green" };
  }
  if (safe >= 60) {
    return { label: "On Track", color: "#38bdf8", tagColor: "processing" };
  }
  if (safe >= 35) {
    return { label: "Berjalan", color: "#fbbf24", tagColor: "warning" };
  }
  return { label: "Tahap Awal", color: "#fb7185", tagColor: "error" };
}

/**
 * Computes responsive bubble radius (in pixels) with exponential contrast
 * so differences in completion percentage are immediately visible.
 */
export function computeBubbleRadius(
  progress: number,
  stageWidth: number,
  stageHeight: number,
): number {
  const safeProgress = clampProgress(progress);
  const normalized = Math.pow(safeProgress / 100, 1.3);
  const safeW = Math.max(320, stageWidth);
  const safeH = Math.max(360, stageHeight);

  if (safeW < 640) {
    const cellW = (safeW - 32) / 3;
    const cellH = (safeH * 0.76) / 3;
    const maxR = Math.max(36, Math.min(cellW, cellH) * 0.42);
    const minR = Math.max(27, maxR * 0.62);
    return Math.round(minR + normalized * (maxR - minR));
  }

  if (safeW < 1024) {
    const base = Math.min(safeW, safeH);
    const minR = Math.max(38, base * 0.072);
    const maxR = Math.min(78, base * 0.13);
    return Math.round(minR + normalized * (maxR - minR));
  }

  const base = Math.min(safeW * 0.85, safeH);
  const minR = Math.max(44, base * 0.078);
  const maxR = Math.min(94, base * 0.148);
  return Math.round(minR + normalized * (maxR - minR));
}

/**
 * Relative (0..1) bubble anchor coordinates for 9 zones:
 * - Mobile (<640): tidy 3x3 grid above Final Account button
 * - Tablet (640-1023): balanced arc
 * - Desktop (>=1024): wide arc around bottom-center Final Account button
 */
export function getResponsiveZonePositions(
  stageWidth: number,
  count = 9,
): ZonePosition[] {
  let base: ZonePosition[];

  if (stageWidth < 640) {
    base = [
      { rx: 0.2, ry: 0.16 },
      { rx: 0.5, ry: 0.16 },
      { rx: 0.8, ry: 0.16 },
      { rx: 0.2, ry: 0.43 },
      { rx: 0.5, ry: 0.43 },
      { rx: 0.8, ry: 0.43 },
      { rx: 0.2, ry: 0.7 },
      { rx: 0.5, ry: 0.7 },
      { rx: 0.8, ry: 0.7 },
    ];
  } else if (stageWidth < 1024) {
    base = [
      { rx: 0.24, ry: 0.18 },
      { rx: 0.5, ry: 0.17 },
      { rx: 0.76, ry: 0.18 },
      { rx: 0.17, ry: 0.45 },
      { rx: 0.83, ry: 0.45 },
      { rx: 0.16, ry: 0.72 },
      { rx: 0.34, ry: 0.79 },
      { rx: 0.84, ry: 0.67 },
      { rx: 0.7, ry: 0.81 },
    ];
  } else {
    base = [
      { rx: 0.3, ry: 0.2 },
      { rx: 0.5, ry: 0.19 },
      { rx: 0.7, ry: 0.2 },
      { rx: 0.19, ry: 0.46 },
      { rx: 0.81, ry: 0.44 },
      { rx: 0.17, ry: 0.74 },
      { rx: 0.33, ry: 0.82 },
      { rx: 0.86, ry: 0.66 },
      { rx: 0.72, ry: 0.83 },
    ];
  }

  if (count <= base.length) {
    return base.slice(0, count);
  }

  const extended = [...base];
  for (let i = base.length; i < count; i += 1) {
    const angle = ((i - base.length) / Math.max(1, count - base.length)) * Math.PI;
    extended.push({
      rx: 0.5 + Math.cos(angle) * 0.25,
      ry: 0.48 + Math.sin(angle) * 0.15,
    });
  }
  return extended;
}

function computeAverageNumericProgress(items: WorkProgressRow[]): number | null {
  const valid = items
    .map((item) => item.progress)
    .filter((p): p is number => typeof p === "number" && Number.isFinite(p));
  if (valid.length === 0) return null;
  const total = valid.reduce((sum, val) => sum + val, 0);
  return clampProgress(total / valid.length);
}

/**
 * Aggregates raw `progress_pekerjaan` rows and local/saved overrides into
 * structured building zones with division breakdowns and financial metrics.
 */
export function buildBuildingZones(
  rows: WorkProgressRow[],
  overrides: WorkProgressOverridesMap = {},
): BuildingZone[] {
  const rowsByBuilding = new Map<string, WorkProgressRow[]>();

  for (const row of rows) {
    const key = normalizeBuildingKey(row.bangunan);
    if (!key) continue;
    const bucket = rowsByBuilding.get(key);
    if (bucket) {
      bucket.push(row);
    } else {
      rowsByBuilding.set(key, [row]);
    }
  }

  const orderedKeys: string[] = CANONICAL_BUILDINGS.map((b) => b.key);
  for (const key of rowsByBuilding.keys()) {
    if (!orderedKeys.includes(key)) {
      orderedKeys.push(key);
    }
  }

  return orderedKeys.map((key, idx) => {
    const canonical = CANONICAL_BUILDINGS.find((b) => b.key === key);
    const items = rowsByBuilding.get(key) ?? [];
    const override = overrides[key];
    const defaultName = canonical?.defaultName ?? formatBuildingDisplayName(key);
    const displayName = override?.customName?.trim() || defaultName;
    const theme = canonical?.theme ?? FALLBACK_ZONE_THEME;

    // Group items by bagian_pekerjaan
    const divisionMap = new Map<string, WorkProgressRow[]>();
    for (const item of items) {
      const divName = (item.bagian_pekerjaan || "LAINNYA").trim();
      const list = divisionMap.get(divName);
      if (list) list.push(item);
      else divisionMap.set(divName, [item]);
    }

    const dbZoneProgress = computeAverageNumericProgress(items);
    const baseZoneProgress =
      typeof override?.progress === "number"
        ? clampProgress(override.progress)
        : dbZoneProgress ?? canonical?.defaultProgress ?? 0;

    const divisionOverrides = override?.divisionProgress ?? {};
    const hasDivisionOverrides = Object.keys(divisionOverrides).length > 0;

    const divisions: WorkDivisionSummary[] = Array.from(
      divisionMap.entries(),
    ).map(([divName, divItems]) => {
      const divBudget = divItems.reduce(
        (sum, item) => sum + (Number.isFinite(item.total) ? item.total : 0),
        0,
      );
      const dbDivProgress = computeAverageNumericProgress(divItems);
      const divProgress =
        typeof divisionOverrides[divName] === "number"
          ? clampProgress(divisionOverrides[divName])
          : typeof override?.progress === "number"
            ? baseZoneProgress
            : dbDivProgress ?? baseZoneProgress;

      return {
        name: divName,
        itemCount: divItems.length,
        totalBudget: divBudget,
        realizedValue: Math.round(divBudget * (divProgress / 100)),
        progress: divProgress,
      };
    });

    const totalBudget = items.reduce(
      (sum, item) => sum + (Number.isFinite(item.total) ? item.total : 0),
      0,
    );

    // If user adjusted individual divisions without an explicit zone-level override,
    // roll up weighted progress by division budget (or item count if budget is 0)
    let finalZoneProgress = baseZoneProgress;
    if (hasDivisionOverrides && typeof override?.progress !== "number" && divisions.length > 0) {
      const totalDivBudget = divisions.reduce((s, d) => s + d.totalBudget, 0);
      if (totalDivBudget > 0) {
        const weighted = divisions.reduce(
          (s, d) => s + d.progress * d.totalBudget,
          0,
        );
        finalZoneProgress = clampProgress(weighted / totalDivBudget);
      } else {
        const totalDivItems = divisions.reduce((s, d) => s + d.itemCount, 0);
        const weighted = divisions.reduce(
          (s, d) => s + d.progress * d.itemCount,
          0,
        );
        finalZoneProgress =
          totalDivItems > 0 ? clampProgress(weighted / totalDivItems) : 0;
      }
    }

    const realizedValue = Math.round(totalBudget * (finalZoneProgress / 100));

    return {
      key,
      order: idx + 1,
      name: displayName,
      defaultName,
      itemCount: items.length,
      totalBudget,
      realizedValue,
      progress: finalZoneProgress,
      theme,
      divisions,
      items,
    };
  });
}

export function computeFinalAccountSummary(
  zones: BuildingZone[],
): FinalAccountSummary {
  const totalZones = zones.length;
  const totalItems = zones.reduce((sum, z) => sum + z.itemCount, 0);
  const totalBudget = zones.reduce((sum, z) => sum + z.totalBudget, 0);
  const totalRealized = zones.reduce((sum, z) => sum + z.realizedValue, 0);
  const remainingBudget = Math.max(0, totalBudget - totalRealized);
  const completedZones = zones.filter((z) => z.progress >= 100).length;

  const averageProgress =
    totalZones > 0
      ? Math.round(
          (zones.reduce((sum, z) => sum + z.progress, 0) / totalZones) * 10,
        ) / 10
      : 0;

  const weightedProgress =
    totalBudget > 0
      ? Math.round((totalRealized / totalBudget) * 1000) / 10
      : averageProgress;

  return {
    totalZones,
    totalItems,
    totalBudget,
    totalRealized,
    remainingBudget,
    weightedProgress,
    averageProgress,
    completedZones,
  };
}

export function filterWorkItems(
  items: WorkProgressRow[],
  searchQuery: string,
  divisionFilter?: string | null,
  floorFilter?: string | null,
): WorkProgressRow[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return items.filter((item) => {
    if (divisionFilter && item.bagian_pekerjaan !== divisionFilter) {
      return false;
    }
    if (floorFilter && (item.lantai ?? "") !== floorFilter) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }

    const haystack = [
      item.nama_pekerjaan,
      item.kode,
      item.jenis_pekerjaan,
      item.sub_jenis_pekerjaan,
      item.bagian_pekerjaan,
      item.lantai,
      item.keterangan,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}
