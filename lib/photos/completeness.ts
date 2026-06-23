import { normalizeCosplayerInput } from "@/lib/photos/cosplayer";
import { visiblePhotoTags } from "@/lib/photos/fileNameTag";
import { normalizeTagKey } from "@/lib/photos/tags";
import type { Photo } from "@/lib/types";

export type PhotoCompletenessStatus = "empty" | "partial" | "complete";

export function isPhotoCatalogComplete(photo: Pick<Photo, "cosplayer" | "tags">) {
  return getPhotoCompletenessStatus(photo) === "complete";
}

export function getPhotoCompletenessStatus(photo: Pick<Photo, "cosplayer" | "tags">): PhotoCompletenessStatus {
  const hasCosplayer = Boolean(normalizeCosplayerInput(photo.cosplayer));
  const hasTags = visiblePhotoTags(photo.tags).length > 0;

  if (hasCosplayer && hasTags) {
    return "complete";
  }

  if (!hasCosplayer && !hasTags) {
    return "empty";
  }

  return "partial";
}

export const PHOTO_COMPLETENESS_LABELS: Record<PhotoCompletenessStatus, string> = {
  empty: "Sem dados",
  partial: "Parcial",
  complete: "Completa"
};

export const PHOTO_COMPLETENESS_COLORS: Record<PhotoCompletenessStatus, string> = {
  empty: "bg-red-500",
  partial: "bg-amber-400",
  complete: "bg-emerald-500"
};

export type PhotoCompletenessSummary = Record<PhotoCompletenessStatus, number>;

export function summarizePhotoCompleteness(photos: Pick<Photo, "cosplayer" | "tags">[]): PhotoCompletenessSummary {
  const summary: PhotoCompletenessSummary = { empty: 0, partial: 0, complete: 0 };

  for (const photo of photos) {
    summary[getPhotoCompletenessStatus(photo)] += 1;
  }

  return summary;
}

const CATALOG_STATUS_ORDER: Record<PhotoCompletenessStatus, number> = {
  partial: 0,
  empty: 1,
  complete: 2
};

export function getVisibleTagSignature(photo: Pick<Photo, "tags">) {
  return visiblePhotoTags(photo.tags)
    .map((tag) => normalizeTagKey(tag))
    .sort()
    .join("\u0000");
}

function compareCatalogFallback(a: Pick<Photo, "title" | "created_at">, b: Pick<Photo, "title" | "created_at">) {
  const dateA = a.created_at ? Date.parse(a.created_at) : 0;
  const dateB = b.created_at ? Date.parse(b.created_at) : 0;

  if (dateA !== dateB) {
    return dateB - dateA;
  }

  return a.title.localeCompare(b.title, "pt-BR");
}

/** Parciais (amarelo) primeiro, agrupadas por conjunto de tags iguais. */
export function sortPhotosForAdminCatalog<T extends Pick<Photo, "cosplayer" | "tags" | "title" | "created_at">>(
  photos: T[]
) {
  const partialGroupSizes = new Map<string, number>();

  for (const photo of photos) {
    if (getPhotoCompletenessStatus(photo) !== "partial") {
      continue;
    }

    const signature = getVisibleTagSignature(photo);
    partialGroupSizes.set(signature, (partialGroupSizes.get(signature) ?? 0) + 1);
  }

  return [...photos].sort((a, b) => {
    const statusA = getPhotoCompletenessStatus(a);
    const statusB = getPhotoCompletenessStatus(b);

    if (statusA !== statusB) {
      return CATALOG_STATUS_ORDER[statusA] - CATALOG_STATUS_ORDER[statusB];
    }

    if (statusA === "partial") {
      const signatureA = getVisibleTagSignature(a);
      const signatureB = getVisibleTagSignature(b);

      if (signatureA !== signatureB) {
        const sizeDiff = (partialGroupSizes.get(signatureB) ?? 0) - (partialGroupSizes.get(signatureA) ?? 0);

        if (sizeDiff !== 0) {
          return sizeDiff;
        }

        return signatureA.localeCompare(signatureB, "pt-BR");
      }
    }

    return compareCatalogFallback(a, b);
  });
}
