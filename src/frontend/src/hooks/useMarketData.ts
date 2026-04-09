import { DataSource, createActor } from "@/backend";
import type { CoinData } from "@/backend";
import { useDataSourceStore } from "@/store/datasource";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";

export function useMarketData() {
  const { actor, isFetching } = useActor(createActor);
  const activeSource = useDataSourceStore((s) => s.activeSource);
  const setLastSyncTime = useDataSourceStore((s) => s.setLastSyncTime);

  return useQuery<CoinData[]>({
    queryKey: ["marketData", activeSource],
    queryFn: async () => {
      if (!actor) return [];
      const result = await actor.fetchMarketData();
      if (result.__kind__ === "ok") {
        setLastSyncTime(new Date().toLocaleString("zh-CN"));
        return result.ok;
      }
      throw new Error(result.err);
    },
    enabled: !!actor && !isFetching,
    staleTime: 60_000,
    retry: 1,
  });
}

export function useBackendDataSource() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<DataSource>({
    queryKey: ["activeDataSource"],
    queryFn: async () => {
      if (!actor) return DataSource.CoinGecko;
      return actor.getActiveDataSource();
    },
    enabled: !!actor && !isFetching,
    staleTime: Number.POSITIVE_INFINITY,
  });
}
