import { isPhotoCatalogComplete } from "@/lib/photos/completeness";
import { createPublicReadClient, createServiceRoleClient } from "@/lib/supabase/server";
import type { Photo, PhotoAnalyticsSummary } from "@/lib/types";
import { normalizePhoto, runPhotoSelectQuery, type RawPhoto } from "@/services/photos/queryCore";

const TOP_PHOTOS_SCAN_BATCH = 80;
const TOP_PHOTOS_MAX_SCAN = 800;

function rankPhotoEngagement(photo: Pick<Photo, "views" | "downloads">) {
  return photo.views + photo.downloads * 2;
}

export async function incrementPhotoViews(photoIds: string[]) {
  if (!photoIds.length) {
    return;
  }

  const supabase = createServiceRoleClient();
  const { error } = await supabase.rpc("increment_photo_views", { photo_ids: photoIds });

  if (error) {
    console.error("increment_photo_views failed:", error.message);
  }
}

export async function resetPhotoEngagementAnalytics() {
  const supabase = createServiceRoleClient();
  const { error: rpcError } = await supabase.rpc("reset_photo_downloads");

  if (!rpcError) {
    const { error: viewsError } = await supabase.from("photos").update({ views: 0 }).not("id", "is", null);

    if (viewsError) {
      throw new Error(viewsError.message);
    }

    return;
  }

  const { error: updateError } = await supabase.from("photos").update({ downloads: 0, views: 0 }).not("id", "is", null);

  if (updateError) {
    throw new Error(updateError.message);
  }
}

/** @deprecated Use resetPhotoEngagementAnalytics(). */
export async function resetPhotoDownloadAnalytics() {
  await resetPhotoEngagementAnalytics();
}

export async function getPhotoAnalyticsSummary(limit = 10): Promise<PhotoAnalyticsSummary> {
  const supabase = await createPublicReadClient();
  const { data: agg, error: aggError } = await supabase.from("photos").select("views,downloads");

  if (aggError) {
    throw new Error(aggError.message);
  }

  const totals = (agg ?? []).reduce(
    (acc, row) => ({
      views: acc.views + (row.views ?? 0),
      downloads: acc.downloads + (row.downloads ?? 0)
    }),
    { views: 0, downloads: 0 }
  );

  const completePool: Photo[] = [];
  let scanOffset = 0;

  while (scanOffset < TOP_PHOTOS_MAX_SCAN) {
    const { data, error } = await runPhotoSelectQuery((select) =>
      supabase
        .from("photos")
        .select(select)
        .order("views", { ascending: false })
        .range(scanOffset, scanOffset + TOP_PHOTOS_SCAN_BATCH - 1)
    );

    if (error) {
      throw new Error(error.message);
    }

    const batch = (data ?? []) as unknown as RawPhoto[];

    if (!batch.length) {
      break;
    }

    scanOffset += batch.length;

    for (const row of batch) {
      const photo = normalizePhoto(row);

      if (isPhotoCatalogComplete(photo)) {
        completePool.push(photo);
      }
    }

    if (batch.length < TOP_PHOTOS_SCAN_BATCH) {
      break;
    }
  }

  const topPhotos = completePool
    .sort((a, b) => rankPhotoEngagement(b) - rankPhotoEngagement(a))
    .slice(0, limit)
    .map((photo) => ({
      id: photo.id,
      preview_url: photo.preview_url,
      url: photo.url,
      views: photo.views,
      downloads: photo.downloads,
      cosplayer: photo.cosplayer,
      tags: photo.tags
    }));

  return {
    totalViews: totals.views,
    totalDownloads: totals.downloads,
    topPhotos
  };
}

export async function countPhotos(filters: { vitrineOnly?: boolean } = {}) {
  const supabase = await createPublicReadClient();
  let query = supabase.from("photos").select("id", { count: "exact", head: true });

  if (filters.vitrineOnly) {
    query = query.is("event_id", null);
  }

  const { count, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  return count ?? 0;
}
