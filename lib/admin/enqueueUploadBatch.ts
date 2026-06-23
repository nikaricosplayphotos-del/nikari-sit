import type { UploadHistoryItem } from "@/components/admin/UploadHistory";
import { normalizePhotoFileName } from "@/lib/photos/fileNameTag";
import { fillUploadSlots } from "@/lib/admin/uploadQueueSlots";

export function uploadDuplicateKey(eventId: string | undefined, fileName: string) {
  return `${eventId ?? "vitrine"}:${normalizePhotoFileName(fileName)}`;
}

type EnqueueUploadBatchInput = {
  currentQueue: UploadHistoryItem[];
  files: File[];
  albumName: string;
  eventId?: string;
  isGroupPhoto?: boolean;
  formatFileSize: (size: number) => string;
};

export function enqueueUploadBatch({
  currentQueue,
  files,
  albumName,
  eventId,
  isGroupPhoto,
  formatFileSize
}: EnqueueUploadBatchInput) {
  const now = Date.now();
  const activeKeys = new Set(
    currentQueue
      .filter((item) => item.status === "Enviando" || item.status === "Na fila")
      .map((item) => uploadDuplicateKey(item.eventId, item.name))
  );

  const acceptedFiles: File[] = [];
  const duplicateErrors: UploadHistoryItem[] = [];

  for (const file of files) {
    const key = uploadDuplicateKey(eventId, file.name);

    if (eventId && activeKeys.has(key)) {
      duplicateErrors.push({
        id: crypto.randomUUID(),
        name: file.name,
        size: formatFileSize(file.size),
        fileSizeBytes: file.size,
        status: "Erro",
        albumName,
        eventId,
        error: `Foto duplicada no álbum: "${file.name}" já está neste lote ou no álbum.`
      });
      continue;
    }

    if (eventId) {
      activeKeys.add(key);
    }

    acceptedFiles.push(file);
  }

  if (!acceptedFiles.length) {
    return { queue: currentQueue, duplicateErrors };
  }

  const nextItems: UploadHistoryItem[] = acceptedFiles.map((file) => ({
    id: crypto.randomUUID(),
    name: file.name,
    size: formatFileSize(file.size),
    fileSizeBytes: file.size,
    status: "Na fila",
    progress: 0,
    previewUrl: URL.createObjectURL(file),
    albumName,
    file,
    eventId,
    isGroupPhoto
  }));

  return {
    queue: fillUploadSlots([...currentQueue, ...nextItems], now),
    duplicateErrors
  };
}
