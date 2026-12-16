import { useCallback, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS, STALE_TIMES } from "../../shared/lib/queryKeys";
import { requireSuperUser } from "../../shared/lib/authGuard";
import {
  clearWorkProgressOverrides,
  fetchAllWorkProgressRows,
  readWorkProgressOverrides,
  saveWorkProgressOverrides,
} from "./api";
import {
  buildBuildingZones,
  clampProgress,
  computeFinalAccountSummary,
} from "./utils/workProgressCalculations";
import type { WorkProgressOverridesMap } from "./types";

interface UseWorkProgressOptions {
  enabled?: boolean;
}

export function useWorkProgress(options: UseWorkProgressOptions = {}) {
  const { enabled = true } = options;

  const [overrides, setOverrides] = useState<WorkProgressOverridesMap>(() =>
    readWorkProgressOverrides(),
  );

  const query = useQuery({
    queryKey: QUERY_KEYS.workProgress,
    queryFn: ({ signal }) => fetchAllWorkProgressRows(signal),
    staleTime: STALE_TIMES.WORK_PROGRESS,
    enabled,
  });

  const rows = useMemo(() => query.data ?? [], [query.data]);

  const zones = useMemo(
    () => buildBuildingZones(rows, overrides),
    [rows, overrides],
  );

  const summary = useMemo(() => computeFinalAccountSummary(zones), [zones]);

  const commitOverrides = useCallback(
    (updater: (prev: WorkProgressOverridesMap) => WorkProgressOverridesMap) => {
      requireSuperUser("Ubah data progress pekerjaan");
      setOverrides((prev) => {
        const next = updater(prev);
        saveWorkProgressOverrides(next);
        return next;
      });
    },
    [],
  );

  const updateZoneProgress = useCallback(
    (zoneKey: string, nextProgress: number) => {
      const clamped = clampProgress(nextProgress);
      commitOverrides((prev) => {
        const existing = prev[zoneKey] ?? {};
        return {
          ...prev,
          [zoneKey]: {
            ...existing,
            progress: clamped,
            divisionProgress: undefined,
          },
        };
      });
    },
    [commitOverrides],
  );

  const updateDivisionProgress = useCallback(
    (zoneKey: string, divisionName: string, nextProgress: number) => {
      const clamped = clampProgress(nextProgress);
      commitOverrides((prev) => {
        const existing = prev[zoneKey] ?? {};
        const zone = zones.find((z) => z.key === zoneKey);
        const seededDivisions: Record<string, number> = {};

        if (zone) {
          for (const div of zone.divisions) {
            seededDivisions[div.name] = div.progress;
          }
        }

        return {
          ...prev,
          [zoneKey]: {
            ...existing,
            progress: undefined,
            divisionProgress: {
              ...seededDivisions,
              ...(existing.divisionProgress ?? {}),
              [divisionName]: clamped,
            },
          },
        };
      });
    },
    [commitOverrides, zones],
  );

  const renameZone = useCallback(
    (zoneKey: string, nextName: string) => {
      commitOverrides((prev) => ({
        ...prev,
        [zoneKey]: {
          ...(prev[zoneKey] ?? {}),
          customName: nextName,
        },
      }));
    },
    [commitOverrides],
  );

  const boostZoneProgress = useCallback(
    (zoneKey: string, delta = 10) => {
      const target = zones.find((z) => z.key === zoneKey);
      if (!target) return;
      updateZoneProgress(zoneKey, target.progress + delta);
    },
    [zones, updateZoneProgress],
  );

  const completeZone = useCallback(
    (zoneKey: string) => {
      updateZoneProgress(zoneKey, 100);
    },
    [updateZoneProgress],
  );

  const randomizeAllProgress = useCallback(() => {
    commitOverrides((prev) => {
      const next: WorkProgressOverridesMap = { ...prev };
      for (const zone of zones) {
        next[zone.key] = {
          ...(prev[zone.key] ?? {}),
          progress: Math.floor(15 + Math.random() * 83),
          divisionProgress: undefined,
        };
      }
      return next;
    });
  }, [commitOverrides, zones]);

  const resetAllProgress = useCallback(() => {
    requireSuperUser("Reset data progress pekerjaan");
    clearWorkProgressOverrides();
    setOverrides({});
  }, []);

  return {
    rows,
    zones,
    summary,
    hasOverrides: Object.keys(overrides).length > 0,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error as Error | null,
    refetch: query.refetch,
    updateZoneProgress,
    updateDivisionProgress,
    renameZone,
    boostZoneProgress,
    completeZone,
    randomizeAllProgress,
    resetAllProgress,
  };
}
