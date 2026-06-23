export const PHOTO_EVENT_JOIN = "events(id,name,type,status)";
export const PHOTO_EVENT_INNER_JOIN = "events!inner(id,name,type)";
export const PHOTO_METADATA_FIELDS =
  "cosplayer,width,height,file_size_bytes,views,downloads,vitrine_pinned,vitrine_order,vitrine_hidden,vitrine_included,album_order";

export const PHOTO_SELECT_BASE = `id,url,title,event_id,tags,${PHOTO_METADATA_FIELDS},created_at,${PHOTO_EVENT_JOIN}`;
export const PHOTO_SELECT_WITH_PREVIEW = `id,url,preview_url,thumbnail_key,title,event_id,tags,${PHOTO_METADATA_FIELDS},created_at,${PHOTO_EVENT_JOIN}`;
export const PHOTO_SELECT_LEGACY_WITH_PREVIEW = `id,url,preview_url,thumbnail_key,title,event_id,tags,created_at,${PHOTO_EVENT_JOIN}`;
export const PHOTO_SELECT_LEGACY_BASE = `id,url,title,event_id,tags,created_at,${PHOTO_EVENT_JOIN}`;

export const PHOTO_SELECT_BASE_WITH_EVENT_TYPE = PHOTO_SELECT_BASE.replace(PHOTO_EVENT_JOIN, PHOTO_EVENT_INNER_JOIN);
export const PHOTO_SELECT_WITH_PREVIEW_AND_EVENT_TYPE = PHOTO_SELECT_WITH_PREVIEW.replace(
  PHOTO_EVENT_JOIN,
  PHOTO_EVENT_INNER_JOIN
);
export const PHOTO_SELECT_LEGACY_WITH_PREVIEW_AND_EVENT_TYPE = PHOTO_SELECT_LEGACY_WITH_PREVIEW.replace(
  PHOTO_EVENT_JOIN,
  PHOTO_EVENT_INNER_JOIN
);
export const PHOTO_SELECT_LEGACY_BASE_WITH_EVENT_TYPE = PHOTO_SELECT_LEGACY_BASE.replace(
  PHOTO_EVENT_JOIN,
  PHOTO_EVENT_INNER_JOIN
);

export function isMissingPreviewColumnError(message: string) {
  return /preview_url/i.test(message) && /(does not exist|could not find|schema cache)/i.test(message);
}

export function isMissingVitrineOrAnalyticsColumnError(message: string) {
  return /(views|downloads|vitrine_pinned|vitrine_order|vitrine_hidden|vitrine_included|album_order)/i.test(message) &&
    /(does not exist|could not find|schema cache)/i.test(message);
}

export function isMissingCoreMetadataColumnError(message: string) {
  return /(cosplayer|width|height|file_size_bytes)/i.test(message) &&
    /(does not exist|could not find|schema cache)/i.test(message);
}

/** @deprecated Use isMissingVitrineOrAnalyticsColumnError or isMissingCoreMetadataColumnError */
export function isMissingMetadataColumnError(message: string) {
  return isMissingVitrineOrAnalyticsColumnError(message) || isMissingCoreMetadataColumnError(message);
}

export function getPhotoSelectClause() {
  return PHOTO_SELECT_WITH_PREVIEW;
}

export function stripPreviewFields<T extends Record<string, unknown>>(row: T) {
  const { preview_url, thumbnail_key, ...coreRow } = row;
  return coreRow;
}

export function stripMetadataFields<T extends Record<string, unknown>>(row: T) {
  const {
    cosplayer,
    width,
    height,
    file_size_bytes,
    views,
    downloads,
    vitrine_pinned,
    vitrine_order,
    vitrine_hidden,
    vitrine_included,
    ...coreRow
  } = row;
  return coreRow;
}

export function resolvePhotoSelectWithoutVitrineAndAnalytics(select: string) {
  return select
    .replace(/,views/g, "")
    .replace(/,downloads/g, "")
    .replace(/,vitrine_pinned/g, "")
    .replace(/,vitrine_order/g, "")
    .replace(/,vitrine_hidden/g, "")
    .replace(/,vitrine_included/g, "")
    .replace(/,album_order/g, "");
}

export function resolvePhotoSelectWithoutMetadata(select: string) {
  return resolvePhotoSelectWithoutVitrineAndAnalytics(select)
    .replace(/,cosplayer/g, "")
    .replace(/,width/g, "")
    .replace(/,height/g, "")
    .replace(/,file_size_bytes/g, "");
}

export function resolvePhotoSelectWithoutPreview(select: string) {
  return select.replace(/,preview_url/g, "");
}

