export const PHOTO_DEFERRED_METADATA_DEFAULTS = {
  cosplayer: ""
} as const;
export type PhotoDeferredMetadata = {
  [Key in keyof typeof PHOTO_DEFERRED_METADATA_DEFAULTS]: string;
};

export type CreatePhotoInput = {
  url: string;
  previewUrl?: string | null;
  b2Key: string;
  thumbnailKey?: string | null;
  title: string;
  eventId?: string | null;
  vitrineIncluded?: boolean;
  tags: string[];
  metadata?: Partial<PhotoDeferredMetadata>;
  width?: number | null;
  height?: number | null;
  file_size_bytes?: number | null;
};

export function buildPhotoInsertRow(input: CreatePhotoInput & { tags: string[] }) {
  return {
    url: input.url,
    preview_url: input.previewUrl ?? null,
    b2_key: input.b2Key,
    thumbnail_key: input.thumbnailKey ?? null,
    title: input.title,
    event_id: input.eventId ?? null,
    vitrine_included: input.vitrineIncluded ?? !input.eventId,
    tags: input.tags,
    width: input.width ?? null,
    height: input.height ?? null,
    file_size_bytes: input.file_size_bytes ?? null,
    ...PHOTO_DEFERRED_METADATA_DEFAULTS,
    ...input.metadata
  };
}
