import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS, STALE_TIMES } from "../../../shared/lib/queryKeys";
import { canViewRestrictedSpb } from "../spb-monitoring/accessRules";
import {
  getBqCoverageSnapshot,
  invalidateBqCoverageCache,
  type BqCoverageCacheResult,
} from "./cache/bqCoverageCache";

export interface UseBqCoverageOptions {
  enabled?: boolean;
}

export const useBqCoverage = ({ enabled = true }: UseBqCoverageOptions = {}) => {
  const queryClient = useQueryClient();
  const canViewRestricted = canViewRestrictedSpb();

  const query = useQuery<BqCoverageCacheResult>({
    queryKey: QUERY_KEYS.bqCoverage(canViewRestricted),
    enabled,
    staleTime: STALE_TIMES.SPB_ANALYTICS,
    queryFn: ({ signal }) =>
      getBqCoverageSnapshot({
        canViewRestricted,
        signal,
      }),
  });

  const forceRefresh = useCallback(async () => {
    invalidateBqCoverageCache();
    const fresh = await getBqCoverageSnapshot({
      force: true,
      canViewRestricted,
    });
    queryClient.setQueryData(QUERY_KEYS.bqCoverage(canViewRestricted), fresh);
    return fresh;
  }, [canViewRestricted, queryClient]);

  return {
    snapshot: query.data?.snapshot ?? null,
    cacheSource: query.data?.source ?? null,
    isStale: query.data?.isStale ?? false,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error,
    forceRefresh,
  };
};
