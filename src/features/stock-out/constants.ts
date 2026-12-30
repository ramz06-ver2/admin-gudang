import type { JobType, Workplace } from "../../shared/types";
import { mockWorkplaces } from "../../mocks/entry";

/**
 * Daftar jenis pekerjaan standar pada formulir Pengeluaran Barang.
 */
export const JOB_TYPES: readonly JobType[] = [
  { id: "job-mechanical", name: "Mechanical" },
  { id: "job-electrical", name: "Electrical" },
  { id: "job-hvac", name: "HVAC" },
  { id: "job-ducting", name: "Ducting" },
];

export const WORKPLACE_OPTIONS: readonly Workplace[] = mockWorkplaces;

/**
 * Menggabungkan lokasi dan jenis pekerjaan untuk disimpan di kolom `tujuan`
 * agar tetap kompatibel dengan RPC `issue_stock` tanpa migrasi tambahan.
 */
export const formatIssueDestination = (
  workplace: string,
  jobType?: string | null,
): string => {
  const cleanPlace = workplace.trim();
  const cleanJob = (jobType ?? "").trim();
  if (!cleanJob) return cleanPlace;
  if (!cleanPlace) return cleanJob;
  return `${cleanPlace} (${cleanJob})`;
};
