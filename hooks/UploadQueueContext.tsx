"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { UploadHistoryItem } from "@/components/admin/UploadHistory";
import { useUploadHistory } from "@/hooks/useUploadHistory";
import { useUploadQueue } from "@/hooks/useUploadQueue";

type UploadQueueContextValue = {
  queue: UploadHistoryItem[];
  setQueue: (updater: UploadHistoryItem[] | ((current: UploadHistoryItem[]) => UploadHistoryItem[])) => void;
  history: UploadHistoryItem[];
  appendToHistory: (item: UploadHistoryItem) => void;
  avgBytesPerMs: number;
  isHistoryReady: boolean;
  displayItems: UploadHistoryItem[];
};

const UploadQueueContext = createContext<UploadQueueContextValue | null>(null);

export function UploadQueueProvider({ children }: { children: ReactNode }) {
  const { history, appendToHistory, isReady } = useUploadHistory();
  const [queue, setQueue] = useState<UploadHistoryItem[]>([]);
  const [avgBytesPerMs, setAvgBytesPerMs] = useState(0);

  const patchQueue = useCallback((updater: (current: UploadHistoryItem[]) => UploadHistoryItem[]) => {
    setQueue(updater);
  }, []);

  const handleMetricsUpdate = useCallback((nextAvgBytesPerMs: number) => {
    setAvgBytesPerMs(nextAvgBytesPerMs);
  }, []);

  useUploadQueue(queue, setQueue, patchQueue, appendToHistory, handleMetricsUpdate);

  const displayItems = useMemo(() => {
    const queueIds = new Set(queue.map((item) => item.id));
    const merged = [...queue, ...history.filter((item) => !queueIds.has(item.id))];
    return merged;
  }, [history, queue]);

  const value = useMemo(
    () => ({
      queue,
      setQueue,
      history,
      appendToHistory,
      avgBytesPerMs,
      isHistoryReady: isReady,
      displayItems
    }),
    [appendToHistory, avgBytesPerMs, displayItems, history, isReady, queue]
  );

  return <UploadQueueContext.Provider value={value}>{children}</UploadQueueContext.Provider>;
}

export function useUploadQueueContext() {
  const context = useContext(UploadQueueContext);

  if (!context) {
    throw new Error("useUploadQueueContext must be used within UploadQueueProvider.");
  }

  return context;
}
