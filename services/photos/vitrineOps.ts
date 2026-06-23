import { normalizeCosplayerInput } from "@/lib/photos/cosplayer";
import { isMissingVitrineOrAnalyticsColumnError } from "@/lib/photos/select";
import { rankByQueryPrefix } from "@/lib/photos/tags";
import { filterPublicVitrinePhotos, sortVitrinePhotos, VITRINE_MAX_PHOTOS, clampVitrineOrder } from "@/lib/photos/vitrine";
import { createPublicReadClient, createServiceRoleClient } from "@/lib/supabase/server";
import type { VitrinePhotoUpdate } from "@/lib/types";
import {
  filterPublishedPhotos,
  normalizePhoto,
  resolvePhotoSelect,
  runPhotoSelectQuery,
  type RawPhoto
} from "@/services/photos/queryCore";

function isVitrineQueryError(message: string) {
  return (
    isMissingVitrineOrAnalyticsColumnError(message) ||
    (/(vitrine_pinned|vitrine_order|vitrine_hidden|vitrine_included)/i.test(message) &&
      /(does not exist|could not find|schema cache)/i.test(message))
  );
}

async function fetchVitrineRows(
  supabase: Awaited<ReturnType<typeof createPublicReadClient>>,
  options: { includeHidden?: boolean; limit: number }
) {
  const curated = await runPhotoSelectQuery((select) => {
    let query = supabase
      .from("photos")
      .select(resolvePhotoSelect({ vitrineOnly: true }, select))
      .eq("vitrine_included", true)
      .order("vitrine_pinned", { ascending: false })
      .order("vitrine_order", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: false })
      .limit(options.limit);

    if (!options.includeHidden) {
      query = query.eq("vitrine_hidden", false);
    }

    return query;
  });

  if (!curated.error) {
    return curated;
  }

  if (!isVitrineQueryError(curated.error.message)) {
    return curated;
  }

  return runPhotoSelectQuery((select) =>
    supabase
      .from("photos")
      .select(resolvePhotoSelect({ vitrineOnly: true }, select))
      .is("event_id", null)
      .order("created_at", { ascending: false })
      .limit(options.limit)
  );
}

export async function countVitrineIncludedPhotos() {
  const supabase = createServiceRoleClient();
  const { count, error } = await supabase
    .from("photos")
    .select("id", { count: "exact", head: true })
    .eq("vitrine_included", true);

  if (error) {
    if (isVitrineQueryError(error.message)) {
      return 0;
    }

    throw new Error(error.message);
  }

  return count ?? 0;
}

export async function getVitrinePhotos(options: { includeHidden?: boolean; includeUnpublished?: boolean; limit?: number } = {}) {
  const supabase = await createPublicReadClient();
  const limit = options.limit ?? VITRINE_MAX_PHOTOS;

  const { data, error } = await fetchVitrineRows(supabase, {
    includeHidden: options.includeHidden,
    limit
  });

  if (error) {
    throw new Error(error.message);
  }

  let photos = ((data ?? []) as unknown as RawPhoto[]).map(normalizePhoto);

  if (!options.includeUnpublished) {
    photos = filterPublishedPhotos(photos);
  }

  if (!options.includeHidden) {
    photos = filterPublicVitrinePhotos(photos);
  }

  return sortVitrinePhotos(photos);
}

export async function updateVitrinePhoto(photoId: string, update: VitrinePhotoUpdate) {
  const supabase = createServiceRoleClient();
  const payload: Record<string, unknown> = {};

  if (update.vitrine_pinned !== undefined) {
    payload.vitrine_pinned = update.vitrine_pinned;

    if (update.vitrine_pinned) {
      payload.vitrine_included = true;
      payload.vitrine_hidden = false;
    }
  }

  if (update.vitrine_order !== undefined) {
    payload.vitrine_order =
      update.vitrine_order === null ? null : clampVitrineOrder(update.vitrine_order);
  }

  if (update.vitrine_hidden !== undefined) {
    payload.vitrine_hidden = update.vitrine_hidden;
  }

  if (update.vitrine_included !== undefined) {
    payload.vitrine_included = update.vitrine_included;
  }

  const { data, error } = await supabase.from("photos").update(payload).eq("id", photoId).select("id").single();

  if (error) {
    if (isVitrineQueryError(error.message)) {
      throw new Error(
        "Colunas de vitrine ausentes no banco. Rode a migration vitrine_included no Supabase."
      );
    }

    throw new Error(error.message);
  }

  return data as { id: string };
}

function normalizeCosplayerKey(value: string) {
  return normalizeCosplayerInput(value).toLowerCase();
}

export async function getCosplayerSuggestions(query: string, limit = 8) {
  const supabase = createServiceRoleClient();
  const term = query.trim();

  if (!term) {
    return [];
  }

  const normalizedQuery = normalizeCosplayerKey(term);
  const unique = new Map<string, string>();

  function ingest(rows: { cosplayer: string | null }[] | null) {
    for (const row of rows ?? []) {
      const cosplayer = normalizeCosplayerInput(row.cosplayer ?? "");

      if (!cosplayer) {
        continue;
      }

      const key = normalizeCosplayerKey(cosplayer);

      if (!key.includes(normalizedQuery)) {
        continue;
      }

      if (!unique.has(key)) {
        unique.set(key, cosplayer);
      }
    }
  }

  const { data: prefixRows, error: prefixError } = await supabase
    .from("photos")
    .select("cosplayer")
    .ilike("cosplayer", `${term}%`)
    .not("cosplayer", "is", null)
    .neq("cosplayer", "")
    .order("cosplayer")
    .limit(500);

  if (prefixError) {
    return [];
  }

  ingest(prefixRows);

  if (unique.size < limit) {
    let offset = 0;
    const batchSize = 500;

    while (unique.size < limit * 4) {
      const { data, error } = await supabase
        .from("photos")
        .select("cosplayer")
        .ilike("cosplayer", `%${term}%`)
        .not("cosplayer", "is", null)
        .neq("cosplayer", "")
        .order("cosplayer")
        .range(offset, offset + batchSize - 1);

      if (error || !data?.length) {
        break;
      }

      ingest(data);
      offset += data.length;

      if (data.length < batchSize) {
        break;
      }
    }
  }

  return rankByQueryPrefix(Array.from(unique.values()), term, normalizeCosplayerKey).slice(0, limit);
}
