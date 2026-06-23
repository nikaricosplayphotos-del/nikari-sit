import { b2FileNameFromPublicUrl, deleteB2Files } from "@/lib/b2/delete";
import { listB2FilesByPrefix } from "@/lib/b2/storage";
import { createServiceRoleClient } from "@/lib/supabase/server";

export type PurgeB2VariantsResult = {
  thumbnailsDeleted: number;
  orphansDeleted: number;
  thumbnailKeysCleared: number;
  failed: string[];
  bytesFreedEstimate: number;
};

type PhotoStorageRow = {
  url: string | null;
  preview_url: string | null;
  b2_key: string | null;
  thumbnail_key: string | null;
};

function collectReferencedKeys(rows: PhotoStorageRow[]) {
  const referenced = new Set<string>();

  for (const row of rows) {
    for (const candidate of [row.b2_key, row.thumbnail_key, b2FileNameFromPublicUrl(row.url), b2FileNameFromPublicUrl(row.preview_url)]) {
      const trimmed = candidate?.trim();

      if (trimmed && !trimmed.startsWith("pending/")) {
        referenced.add(trimmed);
      }
    }
  }

  return referenced;
}

async function fetchPhotoStorageRows() {
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase.from("photos").select("url,preview_url,b2_key,thumbnail_key");

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as PhotoStorageRow[];
}

export async function purgeUnusedB2Variants(dryRun = false): Promise<PurgeB2VariantsResult> {
  const rows = await fetchPhotoStorageRows();
  const referenced = collectReferencedKeys(rows);
  const allFiles = await listB2FilesByPrefix("photos/");
  const thumbnailFiles = allFiles.filter((file) => file.fileName.startsWith("photos/thumbnails/"));
  const orphanFiles = allFiles.filter((file) => {
    if (file.fileName.startsWith("photos/thumbnails/")) {
      return false;
    }

    return !referenced.has(file.fileName);
  });

  const targets = [...thumbnailFiles.map((file) => file.fileName), ...orphanFiles.map((file) => file.fileName)];
  const bytesFreedEstimate = [...thumbnailFiles, ...orphanFiles].reduce((sum, file) => sum + file.contentLength, 0);
  const thumbnailKeysToClear = rows.filter((row) => row.thumbnail_key?.includes("/thumbnails/")).length;

  if (dryRun) {
    return {
      thumbnailsDeleted: thumbnailFiles.length,
      orphansDeleted: orphanFiles.length,
      thumbnailKeysCleared: thumbnailKeysToClear,
      failed: [],
      bytesFreedEstimate
    };
  }

  const deleteResult = await deleteB2Files(targets);

  const supabase = createServiceRoleClient();
  const { error: clearError } = await supabase
    .from("photos")
    .update({ thumbnail_key: null })
    .not("thumbnail_key", "is", null);

  if (clearError) {
    throw new Error(clearError.message);
  }

  return {
    thumbnailsDeleted: deleteResult.deleted.filter((name) => name.startsWith("photos/thumbnails/")).length,
    orphansDeleted: deleteResult.deleted.filter((name) => !name.startsWith("photos/thumbnails/")).length,
    thumbnailKeysCleared: thumbnailKeysToClear,
    failed: deleteResult.failed,
    bytesFreedEstimate
  };
}
