export interface WorkProgressRow {
  id: number;
  kode: string | null;
  bangunan: string;
  bagian_pekerjaan: string;
  sub_bagian_pekerjaan: string | null;
  jenis_pekerjaan: string;
  sub_jenis_pekerjaan: string | null;
  lantai: string | null;
  nama_pekerjaan: string;
  keterangan: string | null;
  satuan: string;
  qty: number;
  harga_satuan: number;
  total: number;
  progress?: number | null;
}

export interface ZoneThemePalette {
  bg: string;
  border: string;
  glow: string;
  accent: string;
}

export interface WorkDivisionSummary {
  name: string;
  itemCount: number;
  totalBudget: number;
  realizedValue: number;
  progress: number;
}

export interface BuildingZone {
  key: string;
  order: number;
  name: string;
  defaultName: string;
  itemCount: number;
  totalBudget: number;
  realizedValue: number;
  progress: number;
  theme: ZoneThemePalette;
  divisions: WorkDivisionSummary[];
  items: WorkProgressRow[];
}

export interface FinalAccountSummary {
  totalZones: number;
  totalItems: number;
  totalBudget: number;
  totalRealized: number;
  remainingBudget: number;
  weightedProgress: number;
  averageProgress: number;
  completedZones: number;
}

export interface ZoneOverrideState {
  progress?: number;
  customName?: string;
  divisionProgress?: Record<string, number>;
}

export type WorkProgressOverridesMap = Record<string, ZoneOverrideState>;

export interface ZonePosition {
  rx: number;
  ry: number;
}

export interface ZoneStatusInfo {
  label: string;
  color: string;
  tagColor: string;
}
