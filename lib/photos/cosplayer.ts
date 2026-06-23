export const PLACEHOLDER_COSPLAYER_NAME = "--";
export const PLACEHOLDER_COSPLAYER_SLUG = "__dash__";

export function isAdminOnlyCosplayerSlug(slug: string) {
  return cosplayerToSlug(slug) === PLACEHOLDER_COSPLAYER_SLUG;
}

export function normalizeCosplayerInput(value: string) {
  return value.trim();
}

export function cosplayerToSlug(value: string) {
  const normalized = normalizeCosplayerInput(value);

  if (normalized === PLACEHOLDER_COSPLAYER_NAME || normalized === PLACEHOLDER_COSPLAYER_SLUG) {
    return PLACEHOLDER_COSPLAYER_SLUG;
  }

  return normalized
    .replace(/^@+/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function hasAssignedCosplayer(value: string) {
  const normalized = normalizeCosplayerInput(value);
  return Boolean(normalized) && normalized !== PLACEHOLDER_COSPLAYER_NAME;
}

export function cosplayersMatch(a: string, b: string) {
  return normalizeCosplayerInput(a).toLowerCase() === normalizeCosplayerInput(b).toLowerCase();
}

export function isCosplayerInstagramHandle(value: string) {
  return normalizeCosplayerInput(value).startsWith("@");
}

export function cosplayerInstagramUrl(value: string) {
  const trimmed = normalizeCosplayerInput(value);

  if (!trimmed.startsWith("@")) {
    return null;
  }

  const handle = trimmed.slice(1).replace(/[^a-zA-Z0-9._]/g, "");

  if (!handle) {
    return null;
  }

  return `https://www.instagram.com/${handle}/`;
}

export function cosplayerDisplayLabel(value: string) {
  const trimmed = normalizeCosplayerInput(value);
  return trimmed || "Sem cosplayer";
}
