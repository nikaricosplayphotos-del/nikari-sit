"use client";

import { useCallback, useEffect, useRef } from "react";
import type { UploadHistoryItem } from "@/components/admin/UploadHistory";
import { getUploadErrorMessage, isDuplicateAlbumPhotoError } from "@/lib/admin/uploadErrors";
import {
  FAST_VISUAL_UPLOAD_DURATION_MS,
  PROGRESS_TICK_MS,
  SLOW_VISUAL_UPLOAD_DURATION_MS,
  type UploadTier
} from "@/lib/admin/uploadQueueConfig";
import { fillUploadSlots, promoteSlowToFast } from "@/lib/admin/uploadQueueSlots";
import { uploadDuplicateKey } from "@/lib/admin/enqueueUploadBatch";
import { uploadPhotoWithTier } from "@/lib/admin/uploadPhotoClient";
import { usePendingUploads } from "@/hooks/PendingUploadsContext";
import { cleanupFailedPhotoAction, preparePhotoUploadAction } from "@/services/adminActions";

function tryReserveFileName(reserved: Set<string>, key: string) {
  if (reserved.has(key)) {
    return false;
  }

  reserved.add(key);
  return true;
}

function hasPendingUploads(items: UploadHistoryItem[]) {
  return items.some((item) => item.status === "Enviando" || item.status === "Na fila");
}

function finalizeQueueAfterItem(items: UploadHistoryItem[], completedId: string, now = Date.now()) {
  const withoutCompleted = items.filter((item) => item.id !== completedId);
  const promoted = promoteSlowToFast(withoutCompleted);
  return fillUploadSlots(promoted, now);
}

export function useUploadQueue(
  queue: UploadHistoryItem[],
  setQueue: (updater: UploadHistoryItem[] | ((current: UploadHistoryItem[]) => UploadHistoryItem[])) => void,
  patchQueue: (updater: (current: UploadHistoryItem[]) => UploadHistoryItem[]) => void,
  appendToHistory: (item: UploadHistoryItem) => void,
  onMetricsUpdate?: (avgBytesPerMs: number) => void
) {
  const { registerPending, updatePending, removePending } = usePendingUploads();
  const uploadingIdsRef = useRef(new Set<string>());
  const terminalIdsRef = useRef(new Set<string>());
  const tierByIdRef = useRef(new Map<string, UploadTier>());
  const reservedNamesRef = useRef(new Set<string>());
  const metricsRef = useRef({ totalBytes: 0, totalMs: 0, samples: 0 });
  const patchQueueRef = useRef(patchQueue);

  patchQueueRef.current = patchQueue;

  const finishQueueItem = useCallback(
    (item: UploadHistoryItem, historyPatch: Omit<UploadHistoryItem, "file"> & { file?: undefined }) => {
      terminalIdsRef.current.add(item.id);
      tierByIdRef.current.delete(item.id);
      uploadingIdsRef.current.delete(item.id);

      if (item.previewUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(item.previewUrl);
      }

      removePending(item.id);
      appendToHistory(historyPatch);
      setQueue((current) => finalizeQueueAfterItem(current, item.id));
    },
    [appendToHistory, removePending, setQueue]
  );

  useEffect(() => {
    queue.forEach((item) => {
      if (item.uploadTier) {
        tierByIdRef.current.set(item.id, item.uploadTier);
      }

      if (item.status === "Enviando" || item.status === "Na fila") {
        updatePending(item.id, { progress: item.progress ?? 0 });
      }
    });
  }, [queue, updatePending]);

  const uploadItem = useCallback(
    async (item: UploadHistoryItem) => {
      if (!item.file || uploadingIdsRef.current.has(item.id) || terminalIdsRef.current.has(item.id)) {
        return;
      }

      uploadingIdsRef.current.add(item.id);

      if (item.uploadTier) {
        tierByIdRef.current.set(item.id, item.uploadTier);
      }

      const reservationKey = uploadDuplicateKey(item.eventId, item.file.name);

      if (item.eventId && !tryReserveFileName(reservedNamesRef.current, reservationKey)) {
        finishQueueItem(item, {
          ...item,
          status: "Erro",
          error: `Foto duplicada no álbum: "${item.file.name}" já está neste lote ou no álbum.`,
          file: undefined
        });
        return;
      }

      let preparedPhotoId: string | null = null;

      try {
        const prepared = await preparePhotoUploadAction({
          title: item.file.name.replace(/\.[^.]+$/, ""),
          fileName: item.file.name,
          eventId: item.eventId,
          tags: [],
          isGroupPhoto: item.isGroupPhoto
        });

        preparedPhotoId = prepared.id;

        registerPending({
          id: item.id,
          photoId: prepared.id,
          eventId: item.eventId,
          name: item.name,
          previewUrl: item.previewUrl ?? "",
          progress: item.progress ?? 8,
          albumName: item.albumName
        });

        const startedAt = item.startedAt ?? Date.now();

        const photo = await uploadPhotoWithTier(
          item.file,
          {
            title: item.file.name.replace(/\.[^.]+$/, ""),
            eventId: item.eventId,
            tags: "",
            photoId: prepared.id
          },
          () => tierByIdRef.current.get(item.id) ?? item.uploadTier ?? "lento"
        );

        const elapsedMs = Math.max(Date.now() - startedAt, 1);
        const bytes = item.fileSizeBytes ?? item.file.size;

        metricsRef.current.totalBytes += bytes;
        metricsRef.current.totalMs += elapsedMs;
        metricsRef.current.samples += 1;

        const avgBytesPerMs = metricsRef.current.totalBytes / metricsRef.current.totalMs;
        onMetricsUpdate?.(avgBytesPerMs);

        terminalIdsRef.current.add(item.id);
        tierByIdRef.current.delete(item.id);
        uploadingIdsRef.current.delete(item.id);

        if (item.previewUrl?.startsWith("blob:")) {
          URL.revokeObjectURL(item.previewUrl);
        }

        removePending(item.id);

        appendToHistory({
          ...item,
          progress: 100,
          status: "Publicado",
          completedAt: Date.now(),
          photoId: photo.id,
          photoUrl: photo.url,
          previewUrl: photo.preview_url ?? photo.url,
          file: undefined
        });

        setQueue((current) => finalizeQueueAfterItem(current, item.id));
      } catch (caughtError) {
        if (preparedPhotoId) {
          await cleanupFailedPhotoAction(preparedPhotoId).catch(() => undefined);
        }

        if (item.eventId && !isDuplicateAlbumPhotoError(caughtError)) {
          reservedNamesRef.current.delete(reservationKey);
        }

        finishQueueItem(item, {
          ...item,
          status: "Erro",
          error: getUploadErrorMessage(caughtError),
          file: undefined
        });
      }
    },
    [appendToHistory, finishQueueItem, onMetricsUpdate, registerPending, removePending, setQueue]
  );

  const pendingUploads = hasPendingUploads(queue);

  useEffect(() => {
    if (!pendingUploads) {
      reservedNamesRef.current.clear();
      terminalIdsRef.current.clear();
    }
  }, [pendingUploads]);

  useEffect(() => {
    if (!pendingUploads) {
      return;
    }

    const interval = window.setInterval(() => {
      const now = Date.now();

      patchQueueRef.current((current) => {
        const progressed = current.map((item) => {
          if (item.status !== "Enviando") {
            return item;
          }

          const startedAt = item.startedAt ?? now;
          const elapsed = now - startedAt;
          const duration =
            item.uploadTier === "lento" ? SLOW_VISUAL_UPLOAD_DURATION_MS : FAST_VISUAL_UPLOAD_DURATION_MS;
          const nextProgress = Math.min(95, Math.max(8, Math.round((elapsed / duration) * 95)));

          return {
            ...item,
            startedAt,
            progress: nextProgress
          };
        });

        return fillUploadSlots(progressed, now);
      });
    }, PROGRESS_TICK_MS);

    return () => window.clearInterval(interval);
  }, [pendingUploads]);

  useEffect(() => {
    if (!pendingUploads) {
      return;
    }

    queue
      .filter((item) => item.status === "Enviando" && !terminalIdsRef.current.has(item.id))
      .forEach((item) => {
        void uploadItem(item);
      });
  }, [queue, pendingUploads, uploadItem]);
}
