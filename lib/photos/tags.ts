import { isInternalPhotoTag, visiblePhotoTags } from "@/lib/photos/fileNameTag";

export function sanitizeTagInput(tag: string) {
  return tag.trim().replace(/^#+/, "");
}

/** Visible tags are stored with an uppercase first letter (pt-BR). */
export function formatVisibleTag(tag: string) {
  const sanitized = sanitizeTagInput(tag);

  if (!sanitized || isInternalPhotoTag(sanitized)) {
    return sanitized;
  }

  return sanitized[0]!.toLocaleUpperCase("pt-BR") + sanitized.slice(1);
}

/** Split comma-separated tag input into unique, sanitized tags. */
export function parseTagsInput(raw: string) {
  return dedupeTags(raw.split(","));
}

export function getActiveTagInputSegment(raw: string) {
  const segment = raw.split(",").pop() ?? raw;
  return segment.trim();
}

export function normalizeTagKey(tag: string) {
  return sanitizeTagInput(tag).toLowerCase();
}

/** Deduplicate tags case-insensitively while preserving the first casing seen. */
export function dedupeTags(tags: string[]) {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const tag of tags) {
    const formatted = formatVisibleTag(tag);

    if (!formatted) {
      continue;
    }

    const key = formatted.toLowerCase();

    if (seen.has(key)) {
      continue;
    }

    seen.add(key);
    result.push(formatted);
  }

  return result;
}

export function mergeTags(existing: string[], toAdd: string[]) {
  return dedupeTags([...existing, ...toAdd]);
}

export function removeTags(existing: string[], toRemove: string[]) {
  const removeKeys = new Set(toRemove.map(normalizeTagKey));

  return existing.filter((tag) => !removeKeys.has(normalizeTagKey(tag)));
}

export function replaceVisibleTags(existing: string[], replacement: string[]) {
  const internal = existing.filter(isInternalPhotoTag);
  return [...internal, ...dedupeTags(replacement)];
}

export function tagMatchesQuery(tag: string, query: string) {
  return normalizeTagKey(tag) === normalizeTagKey(query);
}

export function photoHasVisibleTag(photoTags: string[], query: string) {
  return visiblePhotoTags(photoTags).some((tag) => tagMatchesQuery(tag, query));
}

export function collectVisibleTagStats(photos: { tags: string[] }[]) {
  const counts = new Map<string, { tag: string; count: number }>();

  for (const photo of photos) {
    const seenInPhoto = new Set<string>();

    for (const tag of visiblePhotoTags(photo.tags)) {
      const key = normalizeTagKey(tag);

      if (seenInPhoto.has(key)) {
        continue;
      }

      seenInPhoto.add(key);
      const current = counts.get(key);

      if (current) {
        current.count += 1;
      } else {
        counts.set(key, { tag, count: 1 });
      }
    }
  }

  return Array.from(counts.values()).sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export function rankByQueryPrefix(items: string[], query: string, normalize: (value: string) => string = normalizeTagKey) {
  const normalizedQuery = normalize(query);

  return [...items].sort((a, b) => {
    const aStarts = normalize(a).startsWith(normalizedQuery);
    const bStarts = normalize(b).startsWith(normalizedQuery);

    if (aStarts !== bStarts) {
      return aStarts ? -1 : 1;
    }

    return a.localeCompare(b, "pt-BR");
  });
}

export function filterTagSuggestions(tags: string[], query: string, limit = 8) {
  const normalizedQuery = normalizeTagKey(query);

  if (!normalizedQuery) {
    return [];
  }

  const unique = new Map<string, string>();

  for (const tag of tags) {
    if (isInternalPhotoTag(tag)) {
      continue;
    }

    const key = normalizeTagKey(tag);

    if (!key.includes(normalizedQuery)) {
      continue;
    }

    if (!unique.has(key)) {
      unique.set(key, tag);
    }
  }

  return rankByQueryPrefix(Array.from(unique.values()), query).slice(0, limit);
}
