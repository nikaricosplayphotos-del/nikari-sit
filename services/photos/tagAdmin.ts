import { isInternalPhotoTag, visiblePhotoTags } from "@/lib/photos/fileNameTag";
import { dedupeTags, mergeTags, normalizeTagKey } from "@/lib/photos/tags";
import { createServiceRoleClient } from "@/lib/supabase/server";

function rebuildTags(existing: string[], visible: string[]) {
  const internal = existing.filter(isInternalPhotoTag);
  return [...internal, ...dedupeTags(visible)];
}

export async function renameTagAcrossPhotos(fromTag: string, toTag: string) {
  const supabase = createServiceRoleClient();
  const fromKey = normalizeTagKey(fromTag);
  const { data, error } = await supabase.from("photos").select("id,tags");

  if (error) {
    throw new Error(error.message);
  }

  const updates = (data ?? [])
    .map((row) => {
      const tags = row.tags as string[];
      const visible = visiblePhotoTags(tags);
      const hasTag = visible.some((tag) => normalizeTagKey(tag) === fromKey);

      if (!hasTag) {
        return null;
      }

      const nextVisible = visible.map((tag) => (normalizeTagKey(tag) === fromKey ? toTag : tag));

      return {
        id: row.id as string,
        tags: rebuildTags(tags, nextVisible)
      };
    })
    .filter((row): row is { id: string; tags: string[] } => Boolean(row));

  if (!updates.length) {
    throw new Error(`Nenhuma foto no acervo usa a tag "${fromTag.trim()}".`);
  }

  for (const update of updates) {
    const { error: updateError } = await supabase.from("photos").update({ tags: update.tags }).eq("id", update.id);

    if (updateError) {
      throw new Error(updateError.message);
    }
  }

  return { updatedCount: updates.length };
}

export async function mergeTagsAcrossPhotos(sourceTag: string, targetTag: string) {
  const supabase = createServiceRoleClient();
  const sourceKey = normalizeTagKey(sourceTag);
  const { data, error } = await supabase.from("photos").select("id,tags");

  if (error) {
    throw new Error(error.message);
  }

  const updates = (data ?? [])
    .map((row) => {
      const tags = row.tags as string[];
      const visible = visiblePhotoTags(tags);
      const hasSource = visible.some((tag) => normalizeTagKey(tag) === sourceKey);

      if (!hasSource) {
        return null;
      }

      const withoutSource = visible.filter((tag) => normalizeTagKey(tag) !== sourceKey);
      const nextVisible = mergeTags(withoutSource, [targetTag]);

      return {
        id: row.id as string,
        tags: rebuildTags(tags, nextVisible)
      };
    })
    .filter((row): row is { id: string; tags: string[] } => Boolean(row));

  if (!updates.length) {
    throw new Error(`Nenhuma foto no acervo usa a tag "${sourceTag.trim()}".`);
  }

  for (const update of updates) {
    const { error: updateError } = await supabase.from("photos").update({ tags: update.tags }).eq("id", update.id);

    if (updateError) {
      throw new Error(updateError.message);
    }
  }

  return { updatedCount: updates.length };
}
