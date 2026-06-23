import type { UploadHistoryItem, UploadStatus } from "@/components/admin/UploadHistory";

export const UPLOAD_HISTORY_STORAGE_KEY = "nikari-upload-history";
export const UPLOAD_HISTORY_MAX_ITEMS = 10;
export const UPLOAD_HISTORY_CHANGED_EVENT = "nikari-upload-history-changed";

export type StoredUploadHistoryItem = {
  id: string;
  name: string;
  size: string;
  status: UploadStatus;
  progress?: number;
  previewUrl?: string;
  albumName?: string;
  eventId?: string;
  error?: string;
  startedAt?: number;
  completedAt?: number;
  photoId?: string;
  photoUrl?: string;
};

function isStoredUploadHistoryItem(value: unknown): value is StoredUploadHistoryItem {
  if (!value || typeof value !== "object") {
    return false;
  }

  const item = value as StoredUploadHistoryItem;
  return typeof item.id === "string" && typeof item.name === "string" && typeof item.size === "string" && typeof item.status === "string";
}

function isPersistablePreviewUrl(url?: string) {
  return typeof url === "string" && (url.startsWith("http://") || url.startsWith("https://"));
}

export function isPersistableUploadItem(item: UploadHistoryItem) {
  return item.status === "Publicado" || item.status === "Erro";
}

function normalizeLoadedItem(item: StoredUploadHistoryItem): UploadHistoryItem {
  const rawPreviewUrl = item.photoUrl ?? item.previewUrl;
  const previewUrl = isPersistablePreviewUrl(rawPreviewUrl) ? rawPreviewUrl : undefined;

  if (item.status === "Enviando" || item.status === "Na fila" || item.status === "Processando") {
    return {
      ...item,
      previewUrl,
      status: "Erro",
      error: "Upload interrompido antes de concluir.",
      progress: undefined
    };
  }

  return {
    ...item,
    previewUrl
  };
}

export function toStoredUploadHistoryItem(item: UploadHistoryItem): StoredUploadHistoryItem {
  const previewUrl = item.photoUrl ?? item.previewUrl;

  return {
    id: item.id,
    name: item.name,
    size: item.size,
    status: item.status,
    progress: item.progress,
    previewUrl: isPersistablePreviewUrl(previewUrl) ? previewUrl : undefined,
    albumName: item.albumName,
    eventId: item.eventId,
    error: item.error,
    startedAt: item.startedAt,
    completedAt: item.completedAt,
    photoId: item.photoId,
    photoUrl: item.photoUrl
  };
}

export function trimUploadHistory<T>(items: T[]) {
  return items.slice(0, UPLOAD_HISTORY_MAX_ITEMS);
}

export function loadUploadHistory(): UploadHistoryItem[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(UPLOAD_HISTORY_STORAGE_KEY);

    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw) as unknown;

    if (!Array.isArray(parsed)) {
      return [];
    }

    const normalized = trimUploadHistory(parsed.filter(isStoredUploadHistoryItem).map(normalizeLoadedItem));
    const stored = trimUploadHistory(normalized.filter(isPersistableUploadItem).map(toStoredUploadHistoryItem));

    window.localStorage.setItem(UPLOAD_HISTORY_STORAGE_KEY, JSON.stringify(stored));

    return normalized;
  } catch {
    return [];
  }
}

export function saveUploadHistory(items: UploadHistoryItem[]) {
  if (typeof window === "undefined") {
    return;
  }

  const stored = trimUploadHistory(items.filter(isPersistableUploadItem).map(toStoredUploadHistoryItem));
  window.localStorage.setItem(UPLOAD_HISTORY_STORAGE_KEY, JSON.stringify(stored));
  window.dispatchEvent(new CustomEvent(UPLOAD_HISTORY_CHANGED_EVENT));
}

export function subscribeUploadHistory(onChange: () => void) {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === UPLOAD_HISTORY_STORAGE_KEY) {
      onChange();
    }
  };

  window.addEventListener(UPLOAD_HISTORY_CHANGED_EVENT, onChange);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(UPLOAD_HISTORY_CHANGED_EVENT, onChange);
    window.removeEventListener("storage", handleStorage);
  };
}
