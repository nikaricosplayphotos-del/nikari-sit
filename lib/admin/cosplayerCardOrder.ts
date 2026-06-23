import { UNASSIGNED_COSPLAYER_SLUG } from "@/lib/photos/groupPhoto";

export const COSPLAYER_CARD_ORDER_STORAGE_KEY = "nikari-admin-cosplayer-card-order";

export type CosplayerCardHighlight = "default" | "unassigned" | "group" | "placeholder";

export type CosplayerCardEntry = {
  id: string;
  slug: string;
  cosplayer: string;
  photo_count: number;
  cover_url: string | null;
  highlight: CosplayerCardHighlight;
};

function highlightRank(highlight: CosplayerCardHighlight) {
  switch (highlight) {
    case "unassigned":
      return 0;
    case "group":
      return 1;
    case "placeholder":
      return 2;
    default:
      return 3;
  }
}

export function getDefaultCosplayerCardOrder(entries: CosplayerCardEntry[]) {
  return [...entries]
    .sort((a, b) => {
      const rankDiff = highlightRank(a.highlight) - highlightRank(b.highlight);

      if (rankDiff !== 0) {
        return rankDiff;
      }

      return a.cosplayer.localeCompare(b.cosplayer, "pt-BR");
    })
    .map((entry) => entry.id);
}

export function sortCosplayerCardEntries(entries: CosplayerCardEntry[], savedOrder: string[] | null) {
  if (!savedOrder?.length) {
    const defaultOrder = getDefaultCosplayerCardOrder(entries);
    return orderEntries(entries, defaultOrder);
  }

  const knownIds = new Set(entries.map((entry) => entry.id));
  const normalizedOrder = savedOrder.filter((id) => knownIds.has(id));
  const missingIds = entries
    .filter((entry) => !normalizedOrder.includes(entry.id))
    .sort((a, b) => {
      const rankDiff = highlightRank(a.highlight) - highlightRank(b.highlight);
      return rankDiff !== 0 ? rankDiff : a.cosplayer.localeCompare(b.cosplayer, "pt-BR");
    })
    .map((entry) => entry.id);

  return orderEntries(entries, [...normalizedOrder, ...missingIds]);
}

function orderEntries(entries: CosplayerCardEntry[], order: string[]) {
  const byId = new Map(entries.map((entry) => [entry.id, entry]));

  return order.flatMap((id) => {
    const entry = byId.get(id);
    return entry ? [entry] : [];
  });
}

export function readCosplayerCardOrder() {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(COSPLAYER_CARD_ORDER_STORAGE_KEY);

    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw);

    if (!Array.isArray(parsed) || !parsed.every((item) => typeof item === "string")) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export function writeCosplayerCardOrder(order: string[]) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(COSPLAYER_CARD_ORDER_STORAGE_KEY, JSON.stringify(order));
}

export function isUnassignedCosplayerSlug(slug: string) {
  return slug === UNASSIGNED_COSPLAYER_SLUG;
}
