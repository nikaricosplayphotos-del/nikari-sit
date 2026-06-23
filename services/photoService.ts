import { b2FileNameFromPublicUrl, deleteB2Files } from "@/lib/b2/delete";
import { createPublicReadClient, createServiceRoleClient } from "@/lib/supabase/server";

import { cosplayerToSlug, cosplayersMatch, hasAssignedCosplayer, isAdminOnlyCosplayerSlug, normalizeCosplayerInput } from "@/lib/photos/cosplayer";
import { ensureGroupTag, GROUP_COSPLAYER_NAME, isPlaceholderCosplayer, PLACEHOLDER_COSPLAYER_NAME } from "@/lib/photos/groupPhoto";

import { buildPhotoInsertRow, type CreatePhotoInput } from "@/lib/photos/insertPayload";

import { visiblePhotoTags } from "@/lib/photos/fileNameTag";
import { resolveVitrineIncluded } from "@/lib/photos/vitrine";

import {

  dedupeTags,

  filterTagSuggestions,

  mergeTags,

  normalizeTagKey,

  removeTags,

  replaceVisibleTags

} from "@/lib/photos/tags";

import {

  getPhotoSelectClause,

  isMissingCoreMetadataColumnError,

  isMissingMetadataColumnError,

  isMissingPreviewColumnError,

  isMissingVitrineOrAnalyticsColumnError,

  PHOTO_SELECT_BASE,

  PHOTO_SELECT_BASE_WITH_EVENT_TYPE,

  PHOTO_SELECT_LEGACY_BASE,

  PHOTO_SELECT_LEGACY_BASE_WITH_EVENT_TYPE,

  PHOTO_SELECT_LEGACY_WITH_PREVIEW,

  PHOTO_SELECT_LEGACY_WITH_PREVIEW_AND_EVENT_TYPE,

  PHOTO_SELECT_WITH_PREVIEW,

  PHOTO_SELECT_WITH_PREVIEW_AND_EVENT_TYPE,

  resolvePhotoSelectWithoutMetadata,

  resolvePhotoSelectWithoutPreview,

  resolvePhotoSelectWithoutVitrineAndAnalytics,

  stripMetadataFields,

  stripPreviewFields

} from "@/lib/photos/select";

import { toFileNameTag } from "@/lib/photos/fileNameTag";

import type {

  BulkPhotoMetadataUpdate,

  CosplayerGroup,

  EventStatus,

  Photo,

  PhotoFilters,

  PhotoMetadataUpdate,

  TagStat

} from "@/lib/types";



type RawPhoto = Omit<Photo, "events"> & {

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



const PHOTO_SELECT_FALLBACKS = [

  PHOTO_SELECT_WITH_PREVIEW,

  PHOTO_SELECT_LEGACY_WITH_PREVIEW,

  PHOTO_SELECT_BASE,

  PHOTO_SELECT_LEGACY_BASE

] as const;



function normalizeTags(tags: string[] | null | undefined) {

  return dedupeTags(tags ?? []);

}



function normalizePhoto(row: RawPhoto): Photo {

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



async function runPhotoSelectQuery<T>(build: (select: string) => PromiseLike<SupabaseResult<T>>) {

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



function resolvePhotoSelect(filters: PhotoFilters, select: string) {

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



function applyPhotoFilters<T extends {
  eq: (column: string, value: string | boolean) => T;
  ilike: (column: string, pattern: string) => T;
  is: (column: string, value: null) => T;
}>(

  query: T,

  filters: PhotoFilters

) {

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



function filterPhotosByCosplayerSlug(photos: Photo[], slug: string) {

  const normalizedSlug = cosplayerToSlug(slug);



  if (!normalizedSlug) {

    return [];

  }



  return photos.filter((photo) => cosplayerToSlug(photo.cosplayer) === normalizedSlug);

}



function isPublishedPhoto(photo: Photo) {

  if (!photo.event_id) {

    return true;

  }



  const status = photo.events?.status as EventStatus | undefined;



  if (!status) {

    return true;

  }



  return status === "published";

}



function filterPublishedPhotos(photos: Photo[]) {

  return photos.filter(isPublishedPhoto);

}



export async function getPhotos(filters: PhotoFilters = {}) {
  if (
    !filters.includeUnpublished &&
    ((filters.cosplayerSlug && isAdminOnlyCosplayerSlug(filters.cosplayerSlug)) ||
      (filters.cosplayer && isPlaceholderCosplayer(normalizeCosplayerInput(filters.cosplayer))))
  ) {
    return [];
  }

  const supabase = await createPublicReadClient();



  const { data, error } = await runPhotoSelectQuery(async (select) => {

    const resolvedSelect = resolvePhotoSelect(filters, select);

    let query = supabase.from("photos").select(resolvedSelect);

    if (filters.eventId) {
      query = query
        .order("album_order", { ascending: true, nullsFirst: false })
        .order("created_at", { ascending: false });
    } else {
      query = query.order("created_at", { ascending: false });
    }

    query = applyPhotoFilters(query, filters);



    const normalizedFilterTags = normalizeTags(filters.tags);



    if (normalizedFilterTags.length) {

      query = query.contains("tags", normalizedFilterTags);

    }



    if (filters.query) {

      const normalizedQueryTag = normalizedFilterTags.length ? filters.query : filters.query.trim();

      query = query.or(`title.ilike.%${normalizedQueryTag}%`);

    }

    if (filters.limit !== undefined) {

      const offset = filters.offset ?? 0;

      query = query.range(offset, offset + filters.limit - 1);

    }



    return query;

  });



  if (error) {

    throw new Error(error.message);

  }



  let photos = ((data ?? []) as unknown as RawPhoto[]).map(normalizePhoto);



  if (filters.cosplayerSlug) {

    photos = filterPhotosByCosplayerSlug(photos, filters.cosplayerSlug);

  }



  if (!filters.includeUnpublished) {

    photos = filterPublishedPhotos(photos);

  }



  return photos;

}



export async function searchPhotos(
  searchTerm: string,
  options: { includeUnpublished?: boolean } = {}
) {

  const supabase = await createPublicReadClient();

  const term = searchTerm.trim();



  if (!term) {

    return getPhotos({ includeUnpublished: options.includeUnpublished });

  }



  const { data: matchingEvents, error: eventError } = await supabase

    .from("events")

    .select("id")

    .in("type", ["eventos", "ensaios"])

    .eq("status", "published")

    .ilike("name", `%${term}%`);



  if (eventError) {

    throw new Error(eventError.message);

  }



  const eventIds = ((matchingEvents ?? []) as { id: string }[]).map((event) => event.id);



  if (!eventIds.length) {

    return [];

  }



  const { data, error } = await runPhotoSelectQuery((select) =>

    supabase.from("photos").select(select).in("event_id", eventIds).order("created_at", { ascending: false })

  );



  if (error) {

    throw new Error(error.message);

  }



  let photos = ((data ?? []) as unknown as RawPhoto[]).map(normalizePhoto);

  if (!options.includeUnpublished) {
    photos = filterPublishedPhotos(photos);
  }

  return photos;

}



export async function searchPhotosByTag(
  searchTerm: string,
  options: { includeUnpublished?: boolean } = {}
) {

  const term = searchTerm.trim();



  if (!term) {

    return getPhotos({ includeUnpublished: options.includeUnpublished });

  }

  const matchingTags = await resolveTagSearchMatches(term, options);

  if (!matchingTags.length) {
    return [];
  }

  if (matchingTags.length === 1) {
    return getPhotos({ tags: [matchingTags[0]!], includeUnpublished: options.includeUnpublished });
  }

  const supabase = await createPublicReadClient();
  const orFilter = matchingTags
    .map((tag) => `tags.cs.{${quotePostgrestValue(tag)}}`)
    .join(",");

  const { data, error } = await runPhotoSelectQuery((select) => {
    let query = supabase.from("photos").select(select).or(orFilter).order("created_at", { ascending: false });
    return query;
  });

  if (error) {
    throw new Error(error.message);
  }

  let photos = ((data ?? []) as unknown as RawPhoto[]).map(normalizePhoto);

  if (!options.includeUnpublished) {
    photos = filterPublishedPhotos(photos);
  }

  const normalizedQuery = normalizeTagKey(term);

  return photos.filter((photo) =>
    visiblePhotoTags(photo.tags).some((tag) => normalizeTagKey(tag).includes(normalizedQuery))
  );

}



function quotePostgrestValue(value: string) {
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}



async function resolveTagSearchMatches(
  searchTerm: string,
  options: { includeUnpublished?: boolean }
) {
  const stats = options.includeUnpublished
    ? await getTagStats({ includeUnpublished: true })
    : await getTagStats();

  return filterTagSuggestions(
    stats.map((entry) => entry.tag),
    searchTerm,
    50
  );
}



export async function searchPhotosByCosplayer(
  searchTerm: string,
  options: { includeUnpublished?: boolean } = {}
) {

  const term = searchTerm.trim();



  if (!term) {

    return getPhotos({ includeUnpublished: options.includeUnpublished });

  }

  if (!options.includeUnpublished && (isAdminOnlyCosplayerSlug(term) || isPlaceholderCosplayer(term))) {
    return [];
  }

  const normalizedTerm = term.toLowerCase();
  const photos = await getPhotos({
    cosplayer: `%${normalizedTerm}%`,
    includeUnpublished: options.includeUnpublished
  });
  const slugTerm = cosplayerToSlug(term);

  if (!slugTerm) {
    return photos;
  }

  return photos.filter((photo) => {
    const cosplayer = normalizeCosplayerInput(photo.cosplayer);

    if (!cosplayer) {
      return false;
    }

    if (!options.includeUnpublished && isPlaceholderCosplayer(cosplayer)) {
      return false;
    }

    return (
      cosplayer.toLowerCase().includes(normalizedTerm) ||
      cosplayerToSlug(cosplayer).includes(slugTerm)
    );
  });

}



export async function getPhotosByCosplayerSlug(
  slug: string,
  options: { includeUnpublished?: boolean } = {}
) {
  const { scanPhotosByCosplayerSlug } = await import("@/services/photos/cosplayerQueries");
  return scanPhotosByCosplayerSlug(slug, options);
}

export async function countPhotosByCosplayerSlug(
  slug: string,
  options: { includeUnpublished?: boolean } = {}
) {
  const { countPhotosByCosplayerSlug: countBySlug } = await import("@/services/photos/cosplayerQueries");
  return countBySlug(slug, options);
}

export async function getPhotosWithoutCosplayer(options: { includeUnpublished?: boolean } = {}) {
  const { scanPhotosWithoutCosplayer } = await import("@/services/photos/cosplayerQueries");
  return scanPhotosWithoutCosplayer(options);
}



export async function getPhotoById(id: string) {

  const supabase = await createPublicReadClient();

  const { data, error } = await runPhotoSelectQuery((select) =>

    supabase.from("photos").select(select).eq("id", id).single()

  );



  if (error) {

    return null;

  }



  const photo = normalizePhoto(data as unknown as RawPhoto);



  return isPublishedPhoto(photo) ? photo : null;

}



export async function getPhotosByIds(ids: string[]) {

  if (!ids.length) {

    return [];

  }



  const supabase = await createPublicReadClient();

  const { data, error } = await runPhotoSelectQuery((select) =>

    supabase.from("photos").select(select).in("id", ids)

  );



  if (error) {

    throw new Error(error.message);

  }



  const photos = filterPublishedPhotos(((data ?? []) as unknown as RawPhoto[]).map(normalizePhoto));

  const order = new Map(ids.map((id, index) => [id, index]));



  return photos.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));

}



export async function getAdjacentPhotos(photo: Photo) {

  const supabase = await createPublicReadClient();



  const scopedPhotoQuery = (select: string) => {

    const query = supabase.from("photos").select(select);

    return photo.event_id ? query.eq("event_id", photo.event_id) : query.is("event_id", null);

  };



  const [previousResult, nextResult] = await Promise.all([

    runPhotoSelectQuery((select) =>

      scopedPhotoQuery(select)

        .gt("created_at", photo.created_at)

        .order("created_at", { ascending: true })

        .limit(1)

        .maybeSingle()

    ),

    runPhotoSelectQuery((select) =>

      scopedPhotoQuery(select)

        .lt("created_at", photo.created_at)

        .order("created_at", { ascending: false })

        .limit(1)

        .maybeSingle()

    )

  ]);



  return {

    previous: previousResult.data ? normalizePhoto(previousResult.data as unknown as RawPhoto) : null,

    next: nextResult.data ? normalizePhoto(nextResult.data as unknown as RawPhoto) : null

  };

}



export async function getCosplayerGroups(options: { includeUnpublished?: boolean } = {}): Promise<CosplayerGroup[]> {
  const { scanCosplayerGroups } = await import("@/services/photos/cosplayerQueries");
  return scanCosplayerGroups(options);
}



export async function getTagStats(options: { includeUnpublished?: boolean } = {}): Promise<TagStat[]> {
  if (options.includeUnpublished) {
    const { getTagStatsFromTagsColumn } = await import("@/services/photos/adminCounts");
    return getTagStatsFromTagsColumn();
  }

  const { getPublishedTagStats } = await import("@/services/photos/adminCounts");
  return getPublishedTagStats();
}



export async function getTagSuggestions(query: string, limit = 8) {
  if (!query.trim()) {
    return [];
  }

  const stats = await getTagStats();

  return filterTagSuggestions(
    stats.map((entry) => entry.tag),
    query,
    limit
  );
}



export async function createPhoto(input: CreatePhotoInput) {

  const supabase = createServiceRoleClient();

  const row = buildPhotoInsertRow({ ...input, tags: normalizeTags(input.tags) });



  let result = await supabase.from("photos").insert(row).select(getPhotoSelectClause()).single();



  if (result.error && isMissingMetadataColumnError(result.error.message)) {

    result = await supabase.from("photos").insert(stripMetadataFields(row)).select(PHOTO_SELECT_LEGACY_WITH_PREVIEW).single();

  }



  if (result.error && isMissingPreviewColumnError(result.error.message)) {

    result = await supabase.from("photos").insert(stripPreviewFields(stripMetadataFields(row))).select(PHOTO_SELECT_LEGACY_BASE).single();

  }



  if (result.error) {

    throw new Error(result.error.message);

  }



  return normalizePhoto(result.data as unknown as RawPhoto);

}



export async function findDuplicatePhotoInAlbum(

  eventId: string,

  fileName: string,

  excludePhotoId?: string

) {

  const supabase = createServiceRoleClient();

  const tag = toFileNameTag(fileName);

  const { data, error } = await supabase

    .from("photos")

    .select("id,title")

    .eq("event_id", eventId)

    .contains("tags", [tag]);



  if (error) {

    throw new Error(error.message);

  }



  const duplicate = (data ?? []).find((photo) => photo.id !== excludePhotoId);



  return duplicate ? (duplicate as { id: string; title: string }) : null;

}



export async function updatePhotoAfterUpload(

  id: string,

  input: {

    url: string;

    b2Key: string;

    previewUrl: string;

    thumbnailKey?: string | null;

    width?: number | null;

    height?: number | null;

    file_size_bytes?: number | null;

  }

) {

  const supabase = createServiceRoleClient();



  const payload = {

    url: input.url,

    b2_key: input.b2Key,

    preview_url: input.previewUrl,

    thumbnail_key: input.thumbnailKey,

    width: input.width ?? null,

    height: input.height ?? null,

    file_size_bytes: input.file_size_bytes ?? null

  };



  let result = await supabase.from("photos").update(payload).eq("id", id).select(getPhotoSelectClause()).single();



  if (result.error && isMissingMetadataColumnError(result.error.message)) {

    const { width, height, file_size_bytes, ...withoutMetadata } = payload;

    result = await supabase

      .from("photos")

      .update(withoutMetadata)

      .eq("id", id)

      .select(PHOTO_SELECT_LEGACY_WITH_PREVIEW)

      .single();

  }



  if (result.error && isMissingPreviewColumnError(result.error.message)) {

    result = await supabase

      .from("photos")

      .update({

        url: input.url,

        b2_key: input.b2Key

      })

      .eq("id", id)

      .select(PHOTO_SELECT_LEGACY_BASE)

      .single();

  }



  if (result.error) {

    throw new Error(result.error.message);

  }



  return normalizePhoto(result.data as unknown as RawPhoto);

}



async function fetchPhotosForBulkUpdate(photoIds: string[]) {

  const supabase = createServiceRoleClient();

  const { data, error } = await supabase.from("photos").select("id,tags,cosplayer").in("id", photoIds);



  if (error) {

    throw new Error(error.message);

  }



  return (data ?? []) as { id: string; tags: string[]; cosplayer: string }[];

}



export async function updatePhotoMetadata(photoId: string, update: PhotoMetadataUpdate) {

  const supabase = createServiceRoleClient();

  const currentRows = await fetchPhotosForBulkUpdate([photoId]);

  const current = currentRows[0];



  if (!current) {

    throw new Error("Foto não encontrada.");

  }



  const payload: Record<string, unknown> = {};



  if (update.cosplayer !== undefined) {

    payload.cosplayer = normalizeCosplayerInput(update.cosplayer);

  }



  if (update.tags !== undefined) {

    payload.tags = replaceVisibleTags(current.tags ?? [], update.tags);

  }



  const { data, error } = await supabase

    .from("photos")

    .update(payload)

    .eq("id", photoId)

    .select(getPhotoSelectClause())

    .single();



  if (error) {

    throw new Error(error.message);

  }



  return normalizePhoto(data as unknown as RawPhoto);

}



export async function bulkUpdatePhotosMetadata(input: BulkPhotoMetadataUpdate) {

  const photoIds = Array.from(new Set(input.photoIds.filter(Boolean)));



  if (!photoIds.length) {

    throw new Error("Nenhuma foto selecionada.");

  }



  const supabase = createServiceRoleClient();

  const currentRows = await fetchPhotosForBulkUpdate(photoIds);



  if (!currentRows.length) {

    throw new Error("Nenhuma foto encontrada para atualização.");

  }



  const updates = currentRows.map((row) => {

    const payload: { id: string; cosplayer?: string; tags?: string[] } = { id: row.id };

    if (input.preset === "grupo") {
      payload.cosplayer = GROUP_COSPLAYER_NAME;
      payload.tags = ensureGroupTag(row.tags ?? []);
      return payload;
    }

    if (input.preset === "dash") {
      payload.cosplayer = PLACEHOLDER_COSPLAYER_NAME;

      if (input.tagsMode === "add") {
        payload.tags = mergeTags(row.tags ?? [], input.tags ?? []);
      } else if (input.tagsMode === "replace") {
        payload.tags = replaceVisibleTags(row.tags ?? [], input.tags ?? []);
      } else if (input.tagsMode === "remove") {
        payload.tags = removeTags(row.tags ?? [], input.tags ?? []);
      }

      return payload;
    }

    if (input.cosplayerMode === "add") {
      if (!hasAssignedCosplayer(row.cosplayer ?? "")) {
        payload.cosplayer = normalizeCosplayerInput(input.cosplayer ?? "");
      }
    } else if (input.cosplayerMode === "replace") {
      payload.cosplayer = normalizeCosplayerInput(input.cosplayer ?? "");
    } else if (input.cosplayerMode === "remove") {
      payload.cosplayer = "";
    }

    if (input.tagsMode === "add") {
      payload.tags = mergeTags(row.tags ?? [], input.tags ?? []);
    } else if (input.tagsMode === "replace") {
      payload.tags = replaceVisibleTags(row.tags ?? [], input.tags ?? []);
    } else if (input.tagsMode === "remove") {
      payload.tags = removeTags(row.tags ?? [], input.tags ?? []);
    }

    return payload;

  });



  const results = await Promise.all(

    updates.map(async (update) => {

      const { id, ...fields } = update;



      if (!Object.keys(fields).length) {

        return null;

      }



      const { error } = await supabase.from("photos").update(fields).eq("id", id);



      if (error) {

        throw new Error(error.message);

      }



      return id;

    })

  );



  return {

    updatedIds: results.filter((id): id is string => Boolean(id))

  };

}



export async function deletePhoto(id: string) {

  const supabase = createServiceRoleClient();

  const { data: photo, error: fetchError } = await supabase

    .from("photos")

    .select("id,url,preview_url,event_id,b2_key,thumbnail_key")

    .eq("id", id)

    .single();



  if (fetchError || !photo) {

    throw new Error("Foto não encontrada.");

  }

  const b2Result = await deleteB2Files([
    photo.b2_key,
    photo.thumbnail_key,
    b2FileNameFromPublicUrl(photo.url),
    b2FileNameFromPublicUrl(photo.preview_url)
  ]);

  if (b2Result.failed.length) {
    console.error(`deletePhoto ${id}: failed to remove B2 files:`, b2Result.failed.join(", "));
  }

  const { error } = await supabase.from("photos").delete().eq("id", id);



  if (error) {

    throw new Error(error.message);

  }



  if (photo.event_id) {

    const { data: event } = await supabase.from("events").select("cover_image").eq("id", photo.event_id).single();



    if (event?.cover_image === photo.url) {

      await supabase.from("events").update({ cover_image: null }).eq("id", photo.event_id);

    }

  }



  return photo as {
    id: string;
    url: string;
    preview_url: string | null;
    event_id: string | null;
    b2_key: string | null;
    thumbnail_key: string | null;
  };

}



export function getPhotoVisibleTags(photo: Pick<Photo, "tags">) {

  return visiblePhotoTags(photo.tags);

}



export function photosShareCosplayer(a: string, b: string) {

  return cosplayersMatch(a, b);

}

export { countCatalogCompletePhotos, countDistinctCosplayers, countPhotosWithoutCosplayer } from "@/services/photos/adminCounts";
export { countPhotos, getPhotoAnalyticsSummary, incrementPhotoViews, resetPhotoDownloadAnalytics, resetPhotoEngagementAnalytics } from "@/services/photos/analytics";

export { mergeTagsAcrossPhotos, renameTagAcrossPhotos } from "@/services/photos/tagAdmin";

export { getCosplayerSuggestions, getVitrinePhotos, countVitrineIncludedPhotos, updateVitrinePhoto } from "@/services/photos/vitrineOps";


