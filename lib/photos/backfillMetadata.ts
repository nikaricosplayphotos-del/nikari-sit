import { extractImageMetadata } from "@/lib/photos/imageMetadata";
import { isPublicPhotoUrl } from "@/lib/photos/constants";
import { createServiceRoleClient } from "@/lib/supabase/server";

type PhotoRow = {
  id: string;
  url: string | null;
  title: string;
  width: number | null;
  height: number | null;
  file_size_bytes: number | null;
};

export type BackfillMetadataResult = {
  id: string;
  title: string;
  ok: boolean;
  width?: number | null;
  height?: number | null;
  file_size_bytes?: number | null;
  error?: string;
};

function needsMetadata(photo: PhotoRow) {
  if (!isPublicPhotoUrl(photo.url)) {
    return false;
  }

  return !photo.width || !photo.height || !photo.file_size_bytes;
}

async function downloadOriginal(url: string) {
  const response = await fetch(url, { cache: "no-store" });

  if (!response.ok) {
    throw new Error(`download failed (${response.status})`);
  }

  return Buffer.from(await response.arrayBuffer());
}

export async function backfillMissingPhotoMetadata(limit?: number, force = false) {
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("photos")
    .select("id,url,title,width,height,file_size_bytes")
    .not("url", "is", null)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  const rows = (data ?? []) as PhotoRow[];
  const pending = force ? rows.filter((photo) => isPublicPhotoUrl(photo.url)) : rows.filter(needsMetadata);
  const queue = typeof limit === "number" && Number.isFinite(limit) ? pending.slice(0, limit) : pending;
  const results: BackfillMetadataResult[] = [];

  for (const photo of queue) {
    try {
      const originalBytes = await downloadOriginal(photo.url!);
      const metadata = await extractImageMetadata(originalBytes);

      const { error: updateError } = await supabase
        .from("photos")
        .update({
          width: metadata.width,
          height: metadata.height,
          file_size_bytes: metadata.file_size_bytes
        })
        .eq("id", photo.id);

      if (updateError) {
        throw new Error(updateError.message);
      }

      results.push({
        id: photo.id,
        title: photo.title,
        ok: true,
        width: metadata.width,
        height: metadata.height,
        file_size_bytes: metadata.file_size_bytes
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
    pending: pending.length,
    success,
    failed,
    results
  };
}
