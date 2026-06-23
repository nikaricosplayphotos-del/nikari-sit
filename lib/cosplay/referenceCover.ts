import type { CosplayReference } from "@/lib/cosplay/types";

function isLikelyImageUrl(url: string) {
  return /\.(png|jpe?g|gif|webp|avif|bmp|svg)(\?|#|$)/i.test(url) || /\/image\//i.test(url);
}

function isLikelyVideoUrl(url: string) {
  return /\.(mp4|webm|mov|m4v|ogv)(\?|#|$)/i.test(url) || /\/video\//i.test(url);
}

export function isPreviewableMediaUrl(url: string) {
  return isLikelyImageUrl(url) || isLikelyVideoUrl(url);
}

export function getReferencePreviewUrl(ref: Pick<CosplayReference, "file_url" | "url">) {
  if (ref.file_url?.trim()) {
    return ref.file_url.trim();
  }

  const url = ref.url?.trim();
  if (url && isPreviewableMediaUrl(url)) {
    return url;
  }

  return null;
}

export function getFirstReferenceCoverUrl(
  references: (Pick<CosplayReference, "file_url" | "url" | "sort_order"> &
    Partial<Pick<CosplayReference, "is_primary">>)[]
) {
  const primary = references.find((reference) => reference.is_primary);
  if (primary) {
    const url = getReferencePreviewUrl(primary);
    if (url) return url;
  }

  const sorted = [...references].sort((a, b) => a.sort_order - b.sort_order);

  for (const ref of sorted) {
    const url = getReferencePreviewUrl(ref);
    if (url) {
      return url;
    }
  }

  return null;
}
