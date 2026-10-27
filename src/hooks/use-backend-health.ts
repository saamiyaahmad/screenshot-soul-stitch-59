import { queryOptions, useQuery } from "@tanstack/react-query";

import { checkBackendHealth, type BackendHealth } from "@/lib/dermascan-api";

export type BackendStatus = "checking" | "online" | "offline" | "degraded";

export interface BackendHealthState {
  status: BackendStatus;
  health?: BackendHealth;
}

function toState(health: BackendHealth): BackendHealthState {
  if (!health.modelLoaded) {
    return { status: "degraded", health };
  }
  return { status: "online", health };
}

export const backendHealthQueryOptions = () =>
  queryOptions<BackendHealth, Error, BackendHealthState>({
    queryKey: ["backend-health"],
    queryFn: checkBackendHealth,
    select: toState,
    retry: false,
    staleTime: 30_000,
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });

export function useBackendHealth() {
  const query = useQuery({
    ...backendHealthQueryOptions(),
    // Surface the failure as state rather than a thrown error.
    throwOnError: false,
  });

  const state: BackendHealthState = query.isLoading
    ? { status: "checking" }
    : query.data ?? { status: "offline" };

  return { ...state, refetch: query.refetch, isFetching: query.isFetching };
}
