import { createAndUploadPreviewFromBytes } from "@/lib/b2/upload";
import { isPublicPhotoUrl, isUploadingPlaceholderUrl, PHOTO_UPLOADING_PLACEHOLDER } from "@/lib/photos/constants";
import { createServiceRoleClient } from "@/lib/supabase/server";

export const BACKFILL_PREVIEW_BATCH_SIZE = 50;

type PhotoRow = {
  id: string;
  url: string | null;
  preview_url: string | null;
  thumbnail_key: string | null;
  title: string;
};

export type BackfillPreviewResult = {
  id: string;
  title: string;
  ok: boolean;
  previewUrl?: string;
  error?: string;
};

export type MissingPhotoPreviewStats = {
  pending: number;
  batchSize: number;
};

function needsPreview(photo: PhotoRow) {
  if (!isPublicPhotoUrl(photo.url)) {
    return false;
  }

  return !photo.preview_url || isUploadingPlaceholderUrl(photo.preview_url) || photo.preview_url === photo.url;
}

async function fetchPhotoRowsForPreviewScan() {
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("photos")
    .select("id,url,preview_url,thumbnail_key,title")
    .not("url", "is", null)
    .neq("url", PHOTO_UPLOADING_PLACEHOLDER)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as PhotoRow[];
}

export async function getMissingPhotoPreviewStats(): Promise<MissingPhotoPreviewStats> {
  const rows = await fetchPhotoRowsForPreviewScan();
  const pending = rows.filter(needsPreview).length;

  return {
    pending,
    batchSize: BACKFILL_PREVIEW_BATCH_SIZE
  };
}

async function downloadOriginal(url: string) {
  const response = await fetch(url, { cache: "no-store" });

  if (!response.ok) {
    throw new Error(`download failed (${response.status})`);
  }

  return Buffer.from(await response.arrayBuffer());
}

export async function backfillMissingPhotoPreviews(limit?: number, force = false) {
  const rows = await fetchPhotoRowsForPreviewScan();
  const pendingRows = force ? rows.filter((photo) => isPublicPhotoUrl(photo.url)) : rows.filter(needsPreview);
  const queue =
    typeof limit === "number" && Number.isFinite(limit) ? pendingRows.slice(0, limit) : pendingRows;
  const results: BackfillPreviewResult[] = [];

  for (const photo of queue) {
    try {
      const originalBytes = await downloadOriginal(photo.url!);
      const uploaded = await createAndUploadPreviewFromBytes(originalBytes);

      const supabase = createServiceRoleClient();
      const { error: updateError } = await supabase
        .from("photos")
        .update({
          preview_url: uploaded.previewUrl,
          thumbnail_key: null
        })
        .eq("id", photo.id);

      if (updateError) {
        throw new Error(updateError.message);
      }

      results.push({
        id: photo.id,
        title: photo.title,
        ok: true,
        previewUrl: uploaded.previewUrl
      });
    } catch (cause) {
      results.push({
        id: photo.id,
        title: photo.title,
        ok: false,
        error: cause instanceof Error ? cause.message : "erro desconhecido"
      });
    }
  }

  const success = results.filter((item) => item.ok).length;
  const failed = results.length - success;

  return {
    total: queue.length,
    pending: pendingRows.length,
    remaining: Math.max(0, pendingRows.length - success),
    success,
    failed,
    results
  };
}
