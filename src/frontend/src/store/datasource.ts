import { DataSource } from "@/backend";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface DataSourceState {
  activeSource: DataSource;
  lastSyncTime: string | null;
  setActiveSource: (source: DataSource) => void;
  setLastSyncTime: (time: string) => void;
}

export const useDataSourceStore = create<DataSourceState>()(
  persist(
    (set) => ({
      activeSource: DataSource.CoinGecko,
      lastSyncTime: null,
      setActiveSource: (source) => set({ activeSource: source }),
      setLastSyncTime: (time) => set({ lastSyncTime: time }),
    }),
    {
      name: "cryptosight-datasource",
    },
  ),
);
