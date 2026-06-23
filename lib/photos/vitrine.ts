import type { Photo } from "@/lib/types";

export const VITRINE_MAX_PHOTOS = 20;

/** When the DB column is absent or unset, uploads without álbum were treated as vitrine. */
export function resolveVitrineIncluded(row: { vitrine_included?: boolean | null; event_id?: string | null }) {
  if (typeof row.vitrine_included === "boolean") {
    return row.vitrine_included;
  }

  return row.event_id == null;
}
export const VITRINE_PICKER_PAGE_SIZE = 50;
export function sortVitrinePhotos(photos: Photo[]) {
  return [...photos].sort((a, b) => {
    if (a.vitrine_pinned !== b.vitrine_pinned) {
      return a.vitrine_pinned ? -1 : 1;
    }

    const orderA = a.vitrine_order ?? Number.MAX_SAFE_INTEGER;
    const orderB = b.vitrine_order ?? Number.MAX_SAFE_INTEGER;

    if (orderA !== orderB) {
      return orderA - orderB;
    }

    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });
}

export function filterPublicVitrinePhotos(photos: Photo[]) {
  return photos.filter((photo) => resolveVitrineIncluded(photo) && !photo.vitrine_hidden);
}

export function clampVitrineOrder(value: number) {
  if (!Number.isFinite(value)) {
    return null;
  }

  return Math.min(VITRINE_MAX_PHOTOS, Math.max(1, Math.round(value)));
}
