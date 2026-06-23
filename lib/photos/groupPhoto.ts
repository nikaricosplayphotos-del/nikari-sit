import { normalizeCosplayerInput, PLACEHOLDER_COSPLAYER_NAME } from "@/lib/photos/cosplayer";

export const GROUP_COSPLAYER_NAME = "Grupo";
export const GROUP_TAG = "grupo";
export const UNASSIGNED_COSPLAYER_NAME = "Sem registro";
export const UNASSIGNED_COSPLAYER_SLUG = "__sem_cosplayer__";

export { PLACEHOLDER_COSPLAYER_NAME };
export function normalizeTagKey(tag: string) {
  return tag.trim().toLowerCase();
}

export function isGroupTag(tag: string) {
  return normalizeTagKey(tag) === GROUP_TAG;
}

export function isGroupCosplayer(value: string) {
  return normalizeCosplayerInput(value).toLowerCase() === GROUP_COSPLAYER_NAME.toLowerCase();
}

export function isPlaceholderCosplayer(value: string) {
  return normalizeCosplayerInput(value) === PLACEHOLDER_COSPLAYER_NAME;
}

export function isSpecialCosplayer(value: string) {
  return isGroupCosplayer(value) || isPlaceholderCosplayer(value);
}

export function ensureGroupTag(tags: string[]) {
  const hasGroupTag = tags.some((tag) => isGroupTag(tag));

  if (hasGroupTag) {
    return tags;
  }

  return [GROUP_TAG, ...tags];
}
