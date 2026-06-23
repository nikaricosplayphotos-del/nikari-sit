import { cosplayerToSlug, isAdminOnlyCosplayerSlug, normalizeCosplayerInput } from "@/lib/photos/cosplayer";
import { isPlaceholderCosplayer } from "@/lib/photos/groupPhoto";
import { getPhotoThumbnailUrl } from "@/lib/photos/urls";
import { createPublicReadClient, createServiceRoleClient } from "@/lib/supabase/server";
import type { CosplayerGroup, EventStatus, Photo } from "@/lib/types";
import {
  filterPublishedPhotos,
  normalizePhoto,
  resolvePhotoSelect,
  runPhotoSelectQuery,
  type RawPhoto
} from "@/services/photos/queryCore";

const BATCH_SIZE = 250;

type CosplayerGroupRow = {
  cosplayer: string | null;
  url: string | null;
  preview_url: string | null;
  thumbnail_key?: string | null;
  event_id?: string | null;
  events?: { status: EventStatus } | { status: EventStatus }[] | null;
};

function isPublishedCosplayerRow(row: CosplayerGroupRow) {
  if (!row.event_id) {
    return true;
  }

  const event = Array.isArray(row.events) ? row.events[0] : row.events;
  const status = event?.status;

  if (!status) {
    return true;
  }

  return status === "published";
}

function getCosplayerCoverUrl(row: Pick<CosplayerGroupRow, "url" | "preview_url" | "thumbnail_key">) {
  const thumbnailUrl = getPhotoThumbnailUrl(row);

  return thumbnailUrl || row.url || null;
}

function ingestCosplayerGroupRow(
  groups: Map<string, CosplayerGroup>,
  row: Pick<CosplayerGroupRow, "cosplayer" | "url" | "preview_url" | "thumbnail_key">
) {
  const cosplayer = normalizeCosplayerInput(row.cosplayer ?? "");

  if (!cosplayer) {
    return;
  }

  const key = cosplayer.toLowerCase();
  const current = groups.get(key) ?? {
    cosplayer,
    slug: cosplayerToSlug(cosplayer),
    photo_count: 0,
    cover_url: getCosplayerCoverUrl(row)
  };

  current.photo_count += 1;

  if (!current.cover_url) {
    current.cover_url = getCosplayerCoverUrl(row);
  }

  groups.set(key, current);
}

async function resolveCosplayerNamesForSlug(
  slug: string,
  options: { includeUnpublished?: boolean } = {}
): Promise<string[]> {
  const normalizedSlug = cosplayerToSlug(slug);

  if (!normalizedSlug) {
    return [];
  }

  if (isAdminOnlyCosplayerSlug(normalizedSlug) && !options.includeUnpublished) {
    return [];
  }

  const supabase = options.includeUnpublished ? createServiceRoleClient() : await createPublicReadClient();
  const names = new Set<string>();
  let offset = 0;
  let useEventsJoin = !options.includeUnpublished;

  while (true) {
    const select = useEventsJoin
      ? "cosplayer, event_id, events(status)"
      : "cosplayer, event_id";
    const { data, error } = await supabase
      .from("photos")
      .select(select)
      .neq("cosplayer", "")
      .range(offset, offset + BATCH_SIZE - 1);

    if (error) {
      if (useEventsJoin) {
        useEventsJoin = false;
        offset = 0;
        names.clear();
        continue;
      }

      throw new Error(error.message);
    }

    const batch = (data ?? []) as unknown as CosplayerGroupRow[];

    if (!batch.length) {
      break;
    }

    for (const row of batch) {
      if (!options.includeUnpublished && !isPublishedCosplayerRow(row)) {
        continue;
      }

      const cosplayer = normalizeCosplayerInput(row.cosplayer ?? "");

      if (cosplayer && cosplayerToSlug(cosplayer) === normalizedSlug) {
        names.add(cosplayer);
      }
    }

    offset += batch.length;

    if (batch.length < BATCH_SIZE) {
      break;
    }
  }

  return Array.from(names);
}

function isMissingCosplayerSlugColumn(error: { message?: string } | null) {
  return Boolean(error?.message?.toLowerCase().includes("cosplayer_slug"));
}

async function scanPhotosByCosplayerSlugColumn(
  normalizedSlug: string,
  options: { includeUnpublished?: boolean }
): Promise<Photo[] | null> {
  const supabase = options.includeUnpublished ? createServiceRoleClient() : await createPublicReadClient();
  const photos: Photo[] = [];
  let offset = 0;

  while (true) {
    const { data, error } = await runPhotoSelectQuery((select) => {
      const resolvedSelect = resolvePhotoSelect({ includeUnpublished: options.includeUnpublished }, select);

      return supabase
        .from("photos")
        .select(resolvedSelect)
        .eq("cosplayer_slug", normalizedSlug)
        .range(offset, offset + BATCH_SIZE - 1);
    });

    if (error) {
      if (isMissingCosplayerSlugColumn(error)) {
        return null;
      }

      throw new Error(error.message);
    }

    const rawBatch = data ?? [];

    if (!rawBatch.length) {
      break;
    }

    let batch = (rawBatch as unknown as RawPhoto[]).map(normalizePhoto);

    if (!options.includeUnpublished) {
      batch = filterPublishedPhotos(batch);
    }

    photos.push(...batch);
    offset += rawBatch.length;

    if (rawBatch.length < BATCH_SIZE) {
      break;
    }
  }

  return photos;
}

export async function scanCosplayerGroups(options: { includeUnpublished?: boolean } = {}): Promise<CosplayerGroup[]> {
  const includePlaceholderAlbum = Boolean(options.includeUnpublished);
  const supabase = options.includeUnpublished ? createServiceRoleClient() : await createPublicReadClient();
  const groups = new Map<string, CosplayerGroup>();
  let offset = 0;
  let useEventsJoin = !options.includeUnpublished;

  while (true) {
    const select = useEventsJoin
      ? "cosplayer, url, preview_url, thumbnail_key, event_id, events(status)"
      : "cosplayer, url, preview_url, thumbnail_key, event_id";
    const { data, error } = await supabase.from("photos").select(select).neq("cosplayer", "").range(offset, offset + BATCH_SIZE - 1);

    if (error) {
      if (useEventsJoin) {
        useEventsJoin = false;
        offset = 0;
        groups.clear();
        continue;
      }

      throw new Error(error.message);
    }

    const batch = (data ?? []) as unknown as CosplayerGroupRow[];

    if (!batch.length) {
      break;
    }

    for (const row of batch) {
      if (!options.includeUnpublished && !isPublishedCosplayerRow(row)) {
        continue;
      }

      if (includePlaceholderAlbum || !isPlaceholderCosplayer(normalizeCosplayerInput(row.cosplayer ?? ""))) {
        ingestCosplayerGroupRow(groups, row);
      }
    }

    offset += batch.length;

    if (batch.length < BATCH_SIZE) {
      break;
    }
  }

  return Array.from(groups.values()).sort((a, b) => a.cosplayer.localeCompare(b.cosplayer, "pt-BR"));
}

export async function scanPhotosByCosplayerSlug(
  slug: string,
  options: { includeUnpublished?: boolean } = {}
): Promise<Photo[]> {
  const normalizedSlug = cosplayerToSlug(slug);

  if (!normalizedSlug) {
    return [];
  }

  if (isAdminOnlyCosplayerSlug(normalizedSlug) && !options.includeUnpublished) {
    return [];
  }

  const slugColumnPhotos = await scanPhotosByCosplayerSlugColumn(normalizedSlug, options);

  if (slugColumnPhotos !== null) {
    return slugColumnPhotos;
  }

  const matchingNames = await resolveCosplayerNamesForSlug(slug, options);

  if (!matchingNames.length) {
    return [];
  }

  const supabase = options.includeUnpublished ? createServiceRoleClient() : await createPublicReadClient();
  const photos: Photo[] = [];
  let offset = 0;

  while (true) {
    const { data, error } = await runPhotoSelectQuery((select) => {
      const resolvedSelect = resolvePhotoSelect({ includeUnpublished: options.includeUnpublished }, select);

      return supabase
        .from("photos")
        .select(resolvedSelect)
        .in("cosplayer", matchingNames)
        .range(offset, offset + BATCH_SIZE - 1);
    });

    if (error) {
      throw new Error(error.message);
    }

    const rawBatch = data ?? [];

    if (!rawBatch.length) {
      break;
    }

    let batch = (rawBatch as unknown as RawPhoto[]).map(normalizePhoto);

    if (!options.includeUnpublished) {
      batch = filterPublishedPhotos(batch);
    }

    photos.push(...batch);

    offset += rawBatch.length;

    if (rawBatch.length < BATCH_SIZE) {
      break;
    }
  }

  return photos;
}

async function countPhotosByCosplayerSlugColumn(
  normalizedSlug: string,
  options: { includeUnpublished?: boolean }
): Promise<number | null> {
  const supabase = options.includeUnpublished ? createServiceRoleClient() : await createPublicReadClient();
  let total = 0;
  let offset = 0;
  let useEventsJoin = !options.includeUnpublished;

  while (true) {
    const select = useEventsJoin ? "id, event_id, events(status)" : "id, event_id";
    const { data, error } = await supabase
      .from("photos")
      .select(select)
      .eq("cosplayer_slug", normalizedSlug)
      .range(offset, offset + BATCH_SIZE - 1);

    if (error) {
      if (isMissingCosplayerSlugColumn(error)) {
        return null;
      }

      throw new Error(error.message);
    }

    const batch = (data ?? []) as unknown as CosplayerGroupRow[];

    if (!batch.length) {
      break;
    }

    for (const row of batch) {
      if (!options.includeUnpublished && !isPublishedCosplayerRow(row)) {
        continue;
      }

      total += 1;
    }

    offset += batch.length;

    if (batch.length < BATCH_SIZE) {
      break;
    }
  }

  return total;
}

export async function countPhotosByCosplayerSlug(
  slug: string,
  options: { includeUnpublished?: boolean } = {}
): Promise<number> {
  const normalizedSlug = cosplayerToSlug(slug);

  if (!normalizedSlug) {
    return 0;
  }

  if (isAdminOnlyCosplayerSlug(normalizedSlug) && !options.includeUnpublished) {
    return 0;
  }

  const slugColumnCount = await countPhotosByCosplayerSlugColumn(normalizedSlug, options);

  if (slugColumnCount !== null) {
    return slugColumnCount;
  }

  const matchingNames = await resolveCosplayerNamesForSlug(slug, options);

  if (!matchingNames.length) {
    return 0;
  }

  const supabase = options.includeUnpublished ? createServiceRoleClient() : await createPublicReadClient();
  let total = 0;
  let offset = 0;
  let useEventsJoin = !options.includeUnpublished;

  while (true) {
    const select = useEventsJoin ? "id, event_id, events(status)" : "id, event_id";
    const { data, error } = await supabase
      .from("photos")
      .select(select)
      .in("cosplayer", matchingNames)
      .range(offset, offset + BATCH_SIZE - 1);

    if (error) {
      if (useEventsJoin) {
        useEventsJoin = false;
        offset = 0;
        total = 0;
        continue;
      }

      throw new Error(error.message);
    }

    const batch = (data ?? []) as unknown as CosplayerGroupRow[];

    if (!batch.length) {
      break;
    }

    for (const row of batch) {
      if (!options.includeUnpublished && !isPublishedCosplayerRow(row)) {
        continue;
      }

      total += 1;
    }

    offset += batch.length;

    if (batch.length < BATCH_SIZE) {
      break;
    }
  }

  return total;
}

export async function scanPhotosWithoutCosplayer(options: { includeUnpublished?: boolean } = {}): Promise<Photo[]> {
  const supabase = options.includeUnpublished ? createServiceRoleClient() : await createPublicReadClient();
  const photos: Photo[] = [];
  let offset = 0;

  while (true) {
    const { data, error } = await runPhotoSelectQuery((select) => {
      const resolvedSelect = resolvePhotoSelect({ includeUnpublished: options.includeUnpublished }, select);

      return supabase
        .from("photos")
        .select(resolvedSelect)
        .or('cosplayer.is.null,cosplayer.eq.""')
        .range(offset, offset + BATCH_SIZE - 1);
    });

    if (error) {
      throw new Error(error.message);
    }

    const rawBatch = data ?? [];

    if (!rawBatch.length) {
      break;
    }

    let batch = (rawBatch as unknown as RawPhoto[]).map(normalizePhoto);

    if (!options.includeUnpublished) {
      batch = filterPublishedPhotos(batch);
    }

    photos.push(...batch.filter((photo) => !normalizeCosplayerInput(photo.cosplayer)));

    offset += rawBatch.length;

    if (rawBatch.length < BATCH_SIZE) {
      break;
    }
  }

  return photos;
}
