import { isPhotoCatalogComplete } from "@/lib/photos/completeness";
import { VITRINE_PICKER_PAGE_SIZE } from "@/lib/photos/vitrine";
import type { Photo } from "@/lib/types";
import { getPhotos, searchPhotosByCosplayer, searchPhotosByTag } from "@/services/photoService";

export { VITRINE_PICKER_PAGE_SIZE };
const SCAN_BATCH_SIZE = 80;
const MAX_SCAN_ROUNDS = 24;

export type VitrinePickerMode = "cosplayer" | "tags";

function isEligibleForVitrinePicker(photo: Photo) {
  return !photo.vitrine_included && isPhotoCatalogComplete(photo);
}

export async function getVitrinePickerPhotos(options: {
  scanOffset?: number;
  limit?: number;
  query?: string;
  mode?: VitrinePickerMode;
}) {
  const limit = options.limit ?? VITRINE_PICKER_PAGE_SIZE;
  const query = options.query?.trim() ?? "";
  const mode = options.mode ?? "cosplayer";
  const scanOffset = options.scanOffset ?? 0;

  if (query) {
    const source =
      mode === "tags"
        ? await searchPhotosByTag(query, { includeUnpublished: true })
        : await searchPhotosByCosplayer(query, { includeUnpublished: true });

    const filtered = source.filter(isEligibleForVitrinePicker);
    const photos = filtered.slice(scanOffset, scanOffset + limit);
    const nextScanOffset = scanOffset + photos.length;

    return {
      photos,
      scanOffset: nextScanOffset,
      hasMore: nextScanOffset < filtered.length,
      totalEligible: filtered.length
    };
  }

  let nextScanOffset = scanOffset;
  const photos: Photo[] = [];
  let exhausted = false;
  let rounds = 0;

  while (photos.length < limit && rounds < MAX_SCAN_ROUNDS) {
    rounds += 1;

    const batch = await getPhotos({
      includeUnpublished: true,
      limit: SCAN_BATCH_SIZE,
      offset: nextScanOffset
    });

    if (!batch.length) {
      exhausted = true;
      break;
    }

    nextScanOffset += batch.length;

    for (const photo of batch) {
      if (!isEligibleForVitrinePicker(photo)) {
        continue;
      }

      photos.push(photo);

      if (photos.length >= limit) {
        break;
      }
    }

    if (batch.length < SCAN_BATCH_SIZE) {
      exhausted = true;
      break;
    }
  }

  return {
    photos,
    scanOffset: nextScanOffset,
    hasMore: !exhausted,
    totalEligible: null as number | null
  };
}
