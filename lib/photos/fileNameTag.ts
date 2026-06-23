export function normalizePhotoFileName(fileName: string) {
  return fileName.trim().toLowerCase();
}

export function toFileNameTag(fileName: string) {
  return `_fn:${normalizePhotoFileName(fileName)}`;
}

export function isInternalPhotoTag(tag: string) {
  return tag.startsWith("_fn:");
}

export function visiblePhotoTags(tags: string[]) {
  return tags.filter((tag) => !isInternalPhotoTag(tag));
}
