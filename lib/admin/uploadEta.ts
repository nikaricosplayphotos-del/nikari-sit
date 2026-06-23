import type { UploadHistoryItem } from "@/components/admin/UploadHistory";

export function formatEtaDuration(ms: number) {
  if (!Number.isFinite(ms) || ms <= 0) {
    return null;
  }

  const totalSeconds = Math.ceil(ms / 1000);

  if (totalSeconds < 60) {
    return `~${totalSeconds}s`;
  }

  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  if (minutes < 60) {
    return seconds > 0 ? `~${minutes} min ${seconds}s` : `~${minutes} min`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return remainingMinutes > 0 ? `~${hours}h ${remainingMinutes} min` : `~${hours}h`;
}

export function estimateQueueRemainingMs(queue: UploadHistoryItem[], avgBytesPerMs: number) {
  if (!avgBytesPerMs || avgBytesPerMs <= 0) {
    return null;
  }

  let remainingBytes = 0;

  for (const item of queue) {
    if (item.status !== "Enviando" && item.status !== "Na fila") {
      continue;
    }

    const totalBytes = item.fileSizeBytes ?? 0;

    if (item.status === "Enviando") {
      const progress = item.progress ?? 0;
      remainingBytes += totalBytes * (1 - progress / 100);
      continue;
    }

    remainingBytes += totalBytes;
  }

  if (remainingBytes <= 0) {
    return null;
  }

  return remainingBytes / avgBytesPerMs;
}
