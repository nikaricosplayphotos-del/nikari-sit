"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { UploadHistoryItem } from "@/components/admin/UploadHistory";
import {
  loadUploadHistory,
  saveUploadHistory,
  subscribeUploadHistory,
  trimUploadHistory
} from "@/lib/admin/uploadHistoryStorage";

export function useUploadHistory() {
  const [history, setHistoryState] = useState<UploadHistoryItem[]>([]);
  const [isReady, setIsReady] = useState(false);
  const historyRef = useRef<UploadHistoryItem[]>([]);
  const isInternalSaveRef = useRef(false);

  useEffect(() => {
    const loaded = loadUploadHistory();
    historyRef.current = loaded;
    setHistoryState(loaded);
    setIsReady(true);

    return subscribeUploadHistory(() => {
      if (isInternalSaveRef.current) {
        return;
      }

      const next = loadUploadHistory();
      historyRef.current = next;
      setHistoryState(next);
    });
  }, []);

  const setHistory = useCallback((updater: UploadHistoryItem[] | ((current: UploadHistoryItem[]) => UploadHistoryItem[])) => {
    const next = typeof updater === "function" ? updater(historyRef.current) : updater;
    const trimmed = trimUploadHistory(next);

    historyRef.current = trimmed;
    setHistoryState(trimmed);

    isInternalSaveRef.current = true;

    try {
      saveUploadHistory(trimmed);
    } finally {
      isInternalSaveRef.current = false;
    }
  }, []);

  const appendToHistory = useCallback(
    (item: UploadHistoryItem) => {
      setHistory((current) => [item, ...current]);
    },
    [setHistory]
  );

  const patchHistory = useCallback((updater: (current: UploadHistoryItem[]) => UploadHistoryItem[]) => {
    setHistory((current) => updater(current));
  }, [setHistory]);

  return { history, setHistory, appendToHistory, patchHistory, isReady };
}
