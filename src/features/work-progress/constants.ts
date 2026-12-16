import type { ZoneThemePalette } from "./types";

export const WORK_PROGRESS_STORAGE_KEY =
  "admin-stock-work-progress-overrides-v1";

export interface CanonicalBuildingConfig {
  key: string;
  defaultName: string;
  defaultProgress: number;
  theme: ZoneThemePalette;
}

/**
 * Canonical 9 building zones aligned with the `progress_pekerjaan` table.
 * Ordered to match the 9-bubble stage formation.
 */
export const CANONICAL_BUILDINGS: readonly CanonicalBuildingConfig[] = [
  {
    key: "tamra",
    defaultName: "Tamra",
    defaultProgress: 0,
    theme: {
      bg: "rgba(16, 185, 129, 0.18)",
      border: "rgba(52, 211, 153, 0.68)",
      glow: "rgba(16, 185, 129, 0.35)",
      accent: "#34d399",
    },
  },
  {
    key: "vanna",
    defaultName: "Vanna",
    defaultProgress: 0,
    theme: {
      bg: "rgba(56, 189, 248, 0.18)",
      border: "rgba(56, 189, 248, 0.68)",
      glow: "rgba(56, 189, 248, 0.35)",
      accent: "#38bdf8",
    },
  },
  {
    key: "arrival",
    defaultName: "Arrival",
    defaultProgress: 0,
    theme: {
      bg: "rgba(168, 85, 247, 0.18)",
      border: "rgba(192, 132, 252, 0.68)",
      glow: "rgba(168, 85, 247, 0.35)",
      accent: "#c084fc",
    },
  },
  {
    key: "genset",
    defaultName: "Genset",
    defaultProgress: 0,
    theme: {
      bg: "rgba(245, 158, 11, 0.18)",
      border: "rgba(251, 191, 36, 0.68)",
      glow: "rgba(245, 158, 11, 0.35)",
      accent: "#fbbf24",
    },
  },
  {
    key: "pressuite",
    defaultName: "Pressuite",
    defaultProgress: 0,
    theme: {
      bg: "rgba(244, 63, 94, 0.18)",
      border: "rgba(251, 113, 133, 0.68)",
      glow: "rgba(244, 63, 94, 0.35)",
      accent: "#fb7185",
    },
  },
  {
    key: "royal villa",
    defaultName: "Royal Villa",
    defaultProgress: 0,
    theme: {
      bg: "rgba(99, 102, 241, 0.2)",
      border: "rgba(129, 140, 248, 0.68)",
      glow: "rgba(99, 102, 241, 0.35)",
      accent: "#818cf8",
    },
  },
  {
    key: "site plan",
    defaultName: "Site Plan",
    defaultProgress: 0,
    theme: {
      bg: "rgba(20, 184, 166, 0.18)",
      border: "rgba(45, 212, 191, 0.68)",
      glow: "rgba(20, 184, 166, 0.35)",
      accent: "#2dd4bf",
    },
  },
  {
    key: "wellness",
    defaultName: "Wellness",
    defaultProgress: 0,
    theme: {
      bg: "rgba(236, 72, 153, 0.18)",
      border: "rgba(244, 114, 182, 0.68)",
      glow: "rgba(236, 72, 153, 0.35)",
      accent: "#f472b6",
    },
  },
  {
    key: "elevator",
    defaultName: "Elevator",
    defaultProgress: 0,
    theme: {
      bg: "rgba(14, 165, 233, 0.18)",
      border: "rgba(56, 189, 248, 0.68)",
      glow: "rgba(14, 165, 233, 0.35)",
      accent: "#0ea5e9",
    },
  },
];

export const FALLBACK_ZONE_THEME: ZoneThemePalette = {
  bg: "rgba(100, 116, 139, 0.18)",
  border: "rgba(148, 163, 184, 0.65)",
  glow: "rgba(100, 116, 139, 0.3)",
  accent: "#94a3b8",
};
