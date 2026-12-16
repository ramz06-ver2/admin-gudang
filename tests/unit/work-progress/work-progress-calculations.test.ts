import { describe, it, expect } from "vitest";
import {
  buildBuildingZones,
  clampProgress,
  computeBubbleRadius,
  computeFinalAccountSummary,
  filterWorkItems,
  formatBuildingDisplayName,
  getResponsiveZonePositions,
  getZoneStatus,
} from "@/features/work-progress/utils/workProgressCalculations";
import type { WorkProgressRow } from "@/features/work-progress/types";

const makeRow = (overrides: Partial<WorkProgressRow>): WorkProgressRow => ({
  id: 1,
  kode: "K-01",
  bangunan: "tamra",
  bagian_pekerjaan: "PEKERJAAN GAS",
  sub_bagian_pekerjaan: null,
  jenis_pekerjaan: "PEMIPAAN",
  sub_jenis_pekerjaan: null,
  lantai: "LANTAI 1",
  nama_pekerjaan: "Tabung LPG 50 kg",
  keterangan: null,
  satuan: "buah",
  qty: 4,
  harga_satuan: 1_000_000,
  total: 4_000_000,
  ...overrides,
});

describe("workProgressCalculations", () => {
  it("clamps and rounds progress percentages safely", () => {
    expect(clampProgress(-20)).toBe(0);
    expect(clampProgress(135)).toBe(100);
    expect(clampProgress(49.6)).toBe(50);
    expect(clampProgress(Number.NaN)).toBe(0);
    expect(clampProgress(Number.POSITIVE_INFINITY)).toBe(0);
  });

  it("maps status labels across progress thresholds", () => {
    expect(getZoneStatus(100).label).toBe("Selesai");
    expect(getZoneStatus(88).label).toBe("Hampir Selesai");
    expect(getZoneStatus(65).label).toBe("On Track");
    expect(getZoneStatus(40).label).toBe("Berjalan");
    expect(getZoneStatus(15).label).toBe("Tahap Awal");
  });

  it("scales bubble radius monotonically across mobile, tablet, and desktop breakpoints", () => {
    const mobileSmall = computeBubbleRadius(10, 390, 700);
    const mobileLarge = computeBubbleRadius(95, 390, 700);
    expect(mobileLarge).toBeGreaterThan(mobileSmall);

    const tabletSmall = computeBubbleRadius(10, 800, 700);
    const tabletLarge = computeBubbleRadius(95, 800, 700);
    expect(tabletLarge).toBeGreaterThan(tabletSmall);

    const desktopSmall = computeBubbleRadius(10, 1440, 820);
    const desktopLarge = computeBubbleRadius(95, 1440, 820);
    expect(desktopLarge).toBeGreaterThan(desktopSmall);
  });

  it("returns responsive positions for 9 canonical zones and extends gracefully for extra zones", () => {
    expect(getResponsiveZonePositions(375, 9)).toHaveLength(9);
    expect(getResponsiveZonePositions(820, 9)).toHaveLength(9);
    expect(getResponsiveZonePositions(1440, 9)).toHaveLength(9);
    expect(getResponsiveZonePositions(1440, 11)).toHaveLength(11);
  });

  it("formats display names for canonical and custom buildings", () => {
    expect(formatBuildingDisplayName("royal villa")).toBe("Royal Villa");
    expect(formatBuildingDisplayName("site plan")).toBe("Site Plan");
    expect(formatBuildingDisplayName("power_house")).toBe("Power House");
  });

  it("aggregates rows into 9 canonical building zones with division rollups and overrides", () => {
    const rows: WorkProgressRow[] = [
      makeRow({
        id: 1,
        bangunan: "tamra",
        bagian_pekerjaan: "PEKERJAAN GAS",
        total: 100_000_000,
      }),
      makeRow({
        id: 2,
        bangunan: "tamra",
        bagian_pekerjaan: "PEKERJAAN ELEKTRIKAL",
        total: 300_000_000,
      }),
      makeRow({
        id: 3,
        bangunan: "arrival",
        bagian_pekerjaan: "PEKERJAAN KOLAM POND",
        total: 50_000_000,
      }),
    ];

    const zones = buildBuildingZones(rows, {
      tamra: {
        customName: "Tamra Utama",
        divisionProgress: {
          "PEKERJAAN GAS": 100,
          "PEKERJAAN ELEKTRIKAL": 20,
        },
      },
      arrival: { progress: 80 },
    });

    expect(zones).toHaveLength(9);

    const tamra = zones.find((z) => z.key === "tamra")!;
    expect(tamra.name).toBe("Tamra Utama");
    expect(tamra.itemCount).toBe(2);
    expect(tamra.totalBudget).toBe(400_000_000);
    // Weighted rollup: (100 * 100M + 20 * 300M) / 400M = 40%
    expect(tamra.progress).toBe(40);
    expect(tamra.realizedValue).toBe(160_000_000);

    const arrival = zones.find((z) => z.key === "arrival")!;
    expect(arrival.progress).toBe(80);
    expect(arrival.realizedValue).toBe(40_000_000);

    const summary = computeFinalAccountSummary(zones);
    expect(summary.totalZones).toBe(9);
    expect(summary.totalItems).toBe(3);
    expect(summary.totalBudget).toBe(450_000_000);
    expect(summary.totalRealized).toBe(200_000_000);
    expect(summary.remainingBudget).toBe(250_000_000);
    // 200M / 450M = 44.4%
    expect(summary.weightedProgress).toBe(44.4);
  });

  it("filters BQ items by query, division, and floor", () => {
    const items: WorkProgressRow[] = [
      makeRow({
        id: 1,
        nama_pekerjaan: "Tabung LPG 50 kg",
        bagian_pekerjaan: "PEKERJAAN GAS",
        lantai: "LANTAI 1",
        kode: "LPG",
      }),
      makeRow({
        id: 2,
        nama_pekerjaan: "Panel MDP",
        bagian_pekerjaan: "PEKERJAAN ELEKTRIKAL",
        lantai: "LANTAI BASEMENT",
        kode: "MDP",
      }),
      makeRow({
        id: 3,
        nama_pekerjaan: "Downlight LED",
        bagian_pekerjaan: "PEKERJAAN ELEKTRIKAL",
        lantai: "LANTAI 1",
        kode: "DL1",
      }),
    ];

    expect(filterWorkItems(items, "lpg")).toHaveLength(1);
    expect(filterWorkItems(items, "", "PEKERJAAN ELEKTRIKAL")).toHaveLength(2);
    expect(
      filterWorkItems(items, "", "PEKERJAAN ELEKTRIKAL", "LANTAI 1"),
    ).toHaveLength(1);
    expect(filterWorkItems(items, "mdp", "PEKERJAAN ELEKTRIKAL")).toHaveLength(1);
  });
});
