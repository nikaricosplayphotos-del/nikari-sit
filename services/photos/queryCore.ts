import { cosplayerToSlug, normalizeCosplayerInput } from "@/lib/photos/cosplayer";
import { dedupeTags } from "@/lib/photos/tags";
import {
  isMissingCoreMetadataColumnError,
  isMissingPreviewColumnError,
  isMissingVitrineOrAnalyticsColumnError,
  resolvePhotoSelectWithoutVitrineAndAnalytics,
  PHOTO_SELECT_BASE,
  PHOTO_SELECT_LEGACY_BASE,
  PHOTO_SELECT_LEGACY_WITH_PREVIEW,
  PHOTO_SELECT_WITH_PREVIEW,
  resolvePhotoSelectWithoutMetadata,
  resolvePhotoSelectWithoutPreview,
  PHOTO_SELECT_BASE_WITH_EVENT_TYPE,
  PHOTO_SELECT_LEGACY_BASE_WITH_EVENT_TYPE,
  PHOTO_SELECT_LEGACY_WITH_PREVIEW_AND_EVENT_TYPE,
  PHOTO_SELECT_WITH_PREVIEW_AND_EVENT_TYPE
} from "@/lib/photos/select";
import { resolveVitrineIncluded } from "@/lib/photos/vitrine";
import type { EventStatus, Photo, PhotoFilters } from "@/lib/types";

export type RawPhoto = Omit<Photo, "events"> & {
  events?: Photo["events"] | Photo["events"][];
  preview_url?: string | null;
  thumbnail_key?: string | null;
  cosplayer?: string | null;
  width?: number | null;
  height?: number | null;
  file_size_bytes?: number | null;
  views?: number | null;
  downloads?: number | null;
  vitrine_pinned?: boolean | null;
  vitrine_order?: number | null;
  vitrine_hidden?: boolean | null;
  vitrine_included?: boolean | null;
  album_order?: number | null;
};

type SupabaseResult<T> = {
  data: T;
  error: { message: string } | null;
};

export function normalizeTags(tags: string[] | null | undefined) {
  return dedupeTags(tags ?? []);
}

export function normalizePhoto(row: RawPhoto): Photo {
  const event = Array.isArray(row.events) ? row.events[0] : row.events;

  return {
    id: row.id,
    url: row.url,
    preview_url: row.preview_url ?? null,
    thumbnail_key: row.thumbnail_key ?? null,
    title: row.title,
    event_id: row.event_id,
    tags: normalizeTags(row.tags),
    cosplayer: normalizeCosplayerInput(row.cosplayer ?? ""),
    width: row.width ?? null,
    height: row.height ?? null,
    file_size_bytes: row.file_size_bytes ?? null,
    views: row.views ?? 0,
    downloads: row.downloads ?? 0,
    vitrine_pinned: row.vitrine_pinned ?? false,
    vitrine_order: row.vitrine_order ?? null,
    vitrine_hidden: row.vitrine_hidden ?? false,
    vitrine_included: resolveVitrineIncluded(row),
    album_order: row.album_order ?? null,
    created_at: row.created_at,
    events: event ?? null
  };
}

function resolveSelectFallback(select: string, errorMessage: string) {
  if (isMissingPreviewColumnError(errorMessage)) {
    return resolvePhotoSelectWithoutPreview(select);
  }

  if (isMissingVitrineOrAnalyticsColumnError(errorMessage)) {
    return resolvePhotoSelectWithoutVitrineAndAnalytics(select);
  }

  if (isMissingCoreMetadataColumnError(errorMessage)) {
    return resolvePhotoSelectWithoutMetadata(select);
  }

  return null;
}

export async function runPhotoSelectQuery<T>(build: (select: string) => PromiseLike<SupabaseResult<T>>) {
  let select = PHOTO_SELECT_WITH_PREVIEW;
  let result = await build(select);

  while (result.error) {
    const fallback = resolveSelectFallback(select, result.error.message);

    if (!fallback || fallback === select) {
      break;
    }

    select = fallback;
    result = await build(select);
  }

  return result;
}

export function resolvePhotoSelect(filters: PhotoFilters, select: string) {
  if (!filters.type) {
    return select;
  }

  if (select === PHOTO_SELECT_WITH_PREVIEW) {
    return PHOTO_SELECT_WITH_PREVIEW_AND_EVENT_TYPE;
  }

  if (select === PHOTO_SELECT_LEGACY_WITH_PREVIEW) {
    return PHOTO_SELECT_LEGACY_WITH_PREVIEW_AND_EVENT_TYPE;
  }

  if (select === PHOTO_SELECT_BASE) {
    return PHOTO_SELECT_BASE_WITH_EVENT_TYPE;
  }

  if (select === PHOTO_SELECT_LEGACY_BASE) {
    return PHOTO_SELECT_LEGACY_BASE_WITH_EVENT_TYPE;
  }

  return select.replace("events(id,name,type)", "events!inner(id,name,type)");
}

export function applyPhotoFilters<T extends {
  eq: (column: string, value: string | boolean) => T;
  ilike: (column: string, pattern: string) => T;
  is: (column: string, value: null) => T;
}>(query: T, filters: PhotoFilters) {
  let nextQuery = query;

  if (filters.eventId) {
    nextQuery = nextQuery.eq("event_id", filters.eventId);
  }

  if (filters.type) {
    nextQuery = nextQuery.eq("events.type", filters.type);
  }

  if (filters.cosplayer) {
    nextQuery = nextQuery.ilike("cosplayer", filters.cosplayer);
  }

  if (filters.vitrineOnly) {
    nextQuery = nextQuery.eq("vitrine_included", true);
  }

  return nextQuery;
}

export function filterPhotosByCosplayerSlug(photos: Photo[], slug: string) {
  const normalizedSlug = cosplayerToSlug(slug);

  if (!normalizedSlug) {
    return [];
  }

  return photos.filter((photo) => cosplayerToSlug(photo.cosplayer) === normalizedSlug);
}

export function isPublishedPhoto(photo: Photo) {
  if (!photo.event_id) {
    return true;
  }

  const status = photo.events?.status as EventStatus | undefined;

  if (!status) {
    return true;
  }

  return status === "published";
}

export function filterPublishedPhotos(photos: Photo[]) {
  return photos.filter(isPublishedPhoto);
}
