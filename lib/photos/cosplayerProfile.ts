export function normalizeCosplayerExternalUrl(value: string | null | undefined) {
  const trimmed = value?.trim();

  if (!trimmed) {
    return null;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  const handle = trimmed.replace(/^@+/, "").replace(/[^a-zA-Z0-9._]/g, "");

  if (!handle) {
    return null;
  }

  return `https://www.instagram.com/${handle}/`;
}

export function isCosplayerInstagramUrl(url: string) {
  return /instagram\.com/i.test(url);
}

export function cosplayerExternalLinkShortLabel(url: string, fromAdminProfile: boolean) {
  if (isCosplayerInstagramUrl(url)) {
    return "Instagram";
  }

  return fromAdminProfile ? "Perfil externo" : "Instagram";
}

export function cosplayerExternalLinkActionLabel(url: string, fromAdminProfile: boolean) {
  if (isCosplayerInstagramUrl(url)) {
    return "Abrir Instagram";
  }

  return fromAdminProfile ? "Abrir perfil externo" : "Abrir Instagram";
}

export function cosplayerExternalLinkHost(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
