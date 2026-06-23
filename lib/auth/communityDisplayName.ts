const DISPLAY_NAME_MAX_LENGTH = 48;

export function normalizeCommunityDisplayName(value: string) {
  return value.trim().replace(/\s+/g, " ").slice(0, DISPLAY_NAME_MAX_LENGTH);
}

export function resolveCommunityDisplayName(...candidates: Array<string | null | undefined>) {
  for (const candidate of candidates) {
    const normalized = normalizeCommunityDisplayName(candidate ?? "");

    if (normalized) {
      return normalized;
    }
  }

  return "Usuário NIKARI";
}
