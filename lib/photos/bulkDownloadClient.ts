import { getPhotoDownloadPath } from "@/lib/photos/download";
import type { PhotoSelectionItem } from "@/lib/types";

const BATCH_SIZE = 2;
const BATCH_DELAY_MS = 400;

function wait(ms: number) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function triggerDownload(path: string) {
  const anchor = document.createElement("a");
  anchor.href = path;
  anchor.download = "";
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}

export async function downloadPhotosAsZip(photoIds: string[]) {
  const response = await fetch("/api/photos/bulk-download", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ photoIds })
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(payload?.error ?? "Não foi possível preparar o download.");
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = "nikari-selecao.zip";
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(objectUrl);
}

export async function downloadPhotosIndividually(
  photos: PhotoSelectionItem[],
  onProgress?: (completed: number, total: number) => void
) {
  let completed = 0;

  for (let index = 0; index < photos.length; index += BATCH_SIZE) {
    const batch = photos.slice(index, index + BATCH_SIZE);

    for (const photo of batch) {
      triggerDownload(getPhotoDownloadPath(photo.id));
      completed += 1;
      onProgress?.(completed, photos.length);
    }

    if (index + BATCH_SIZE < photos.length) {
      await wait(BATCH_DELAY_MS);
    }
  }
}

export function isMobileDownloadDefault() {
  if (typeof window === "undefined") {
    return false;
  }

  return window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
}
