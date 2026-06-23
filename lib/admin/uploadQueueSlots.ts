import type { UploadHistoryItem } from "@/components/admin/UploadHistory";
import {
  MAX_ACTIVE_UPLOADS,
  MAX_FAST_UPLOADS,
  type UploadTier
} from "@/lib/admin/uploadQueueConfig";

function countSending(items: UploadHistoryItem[]) {
  return items.filter((item) => item.status === "Enviando");
}

function nextTier(sending: UploadHistoryItem[]): UploadTier {
  const fastCount = sending.filter((item) => item.uploadTier === "acelerado").length;
  return fastCount < MAX_FAST_UPLOADS ? "acelerado" : "lento";
}

export function promoteSlowToFast(items: UploadHistoryItem[]) {
  const hasFast = items.some((item) => item.status === "Enviando" && item.uploadTier === "acelerado");

  if (hasFast) {
    return items;
  }

  let promoted = false;

  return items.map((item) => {
    if (!promoted && item.status === "Enviando" && item.uploadTier === "lento") {
      promoted = true;
      return { ...item, uploadTier: "acelerado" as const };
    }

    return item;
  });
}

export function fillUploadSlots(items: UploadHistoryItem[], now = Date.now()) {
  const next = [...items];
  let sending = countSending(next);

  for (let index = 0; index < next.length && sending.length < MAX_ACTIVE_UPLOADS; index += 1) {
    if (next[index].status !== "Na fila") {
      continue;
    }

    const uploadTier = nextTier(sending);
    const activated = {
      ...next[index],
      status: "Enviando" as const,
      uploadTier,
      progress: 8,
      startedAt: now
    };

    next[index] = activated;
    sending = [...sending, activated];
  }

  return next;
}

export function assignBatchSlots(currentQueue: UploadHistoryItem[], batchSize: number) {
  const sending = countSending(currentQueue);
  let fastCount = sending.filter((item) => item.uploadTier === "acelerado").length;
  const activeCount = sending.length;

  return Array.from({ length: batchSize }, (_, index) => {
    const slot = activeCount + index;

    if (slot >= MAX_ACTIVE_UPLOADS) {
      return { shouldStart: false as const };
    }

    const uploadTier: UploadTier = fastCount < MAX_FAST_UPLOADS ? "acelerado" : "lento";

    if (uploadTier === "acelerado") {
      fastCount += 1;
    }

    return { shouldStart: true as const, uploadTier };
  });
}
