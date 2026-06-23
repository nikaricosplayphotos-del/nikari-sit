import { isPhotoCatalogComplete } from "@/lib/photos/completeness";
import { normalizeCosplayerInput } from "@/lib/photos/cosplayer";
import { collectVisibleTagStats } from "@/lib/photos/tags";
import { createPublicReadClient, createServiceRoleClient } from "@/lib/supabase/server";
import type { EventStatus } from "@/lib/types";

const BATCH_SIZE = 250;

type PublishedTagRow = {
  tags: string[] | null;
  event_id?: string | null;
  events?: { status: EventStatus } | { status: EventStatus }[] | null;
};

function isPublishedTagRow(row: PublishedTagRow) {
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

/** Tags de fotos publicadas — só coluna `tags`, sem carregar o catálogo inteiro. */
export async function getPublishedTagStats() {
  const supabase = await createPublicReadClient();
  const tagRows: { tags: string[] }[] = [];
  let offset = 0;
  let useEventsJoin = true;

  while (true) {
    const select = useEventsJoin ? "tags, event_id, events(status)" : "tags, event_id";
    const { data, error } = await supabase
      .from("photos")
      .select(select)
      .range(offset, offset + BATCH_SIZE - 1);

    if (error) {
      if (useEventsJoin) {
        useEventsJoin = false;
        offset = 0;
        tagRows.length = 0;
        continue;
      }

      throw new Error(error.message);
    }

    const batch = (data ?? []) as unknown as PublishedTagRow[];

    if (!batch.length) {
      break;
    }

    for (const row of batch) {
      if (!isPublishedTagRow(row)) {
        continue;
      }

      tagRows.push({ tags: row.tags ?? [] });
    }

    offset += batch.length;

    if (batch.length < BATCH_SIZE) {
      break;
    }
  }

  return collectVisibleTagStats(tagRows);
}

export async function countCatalogCompletePhotos() {
  const supabase = createServiceRoleClient();
  let complete = 0;
  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from("photos")
      .select("cosplayer,tags")
      .range(offset, offset + BATCH_SIZE - 1);

    if (error) {
      throw new Error(error.message);
    }

    const batch = data ?? [];

    if (!batch.length) {
      break;
    }

    for (const row of batch) {
      if (isPhotoCatalogComplete({ cosplayer: row.cosplayer ?? "", tags: row.tags ?? [] })) {
        complete += 1;
      }
    }

    offset += batch.length;

    if (batch.length < BATCH_SIZE) {
      break;
    }
  }

  return complete;
}

export async function countPhotosWithoutCosplayer() {
  const supabase = createServiceRoleClient();
  const { count, error } = await supabase
    .from("photos")
    .select("id", { count: "exact", head: true })
    .or('cosplayer.is.null,cosplayer.eq.""');

  if (error) {
    throw new Error(error.message);
  }

  return count ?? 0;
}

export async function countDistinctCosplayers() {
  const supabase = createServiceRoleClient();
  const seen = new Set<string>();
  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from("photos")
      .select("cosplayer")
      .neq("cosplayer", "")
      .range(offset, offset + BATCH_SIZE - 1);

    if (error) {
      throw new Error(error.message);
    }

    const batch = data ?? [];

    if (!batch.length) {
      break;
    }

    for (const row of batch) {
      const cosplayer = normalizeCosplayerInput(row.cosplayer ?? "");

      if (cosplayer) {
        seen.add(cosplayer.toLowerCase());
      }
    }

    offset += batch.length;

    if (batch.length < BATCH_SIZE) {
      break;
    }
  }

  return seen.size;
}

export async function getTagStatsFromTagsColumn() {
  const supabase = createServiceRoleClient();
  const tagRows: { tags: string[] }[] = [];
  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from("photos")
      .select("tags")
      .range(offset, offset + BATCH_SIZE - 1);

    if (error) {
      throw new Error(error.message);
    }

    const batch = data ?? [];

    if (!batch.length) {
      break;
    }

    tagRows.push(...batch.map((row) => ({ tags: row.tags ?? [] })));
    offset += batch.length;

    if (batch.length < BATCH_SIZE) {
      break;
    }
  }

  return collectVisibleTagStats(tagRows);
}
