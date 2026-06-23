import { isUploadingPlaceholderUrl } from "@/lib/photos/constants";
import type { Event } from "@/lib/types";

export const ALBUM_COVER_PLACEHOLDER_LABEL = "Sem capa";

export function formatAlbumDate(event: Event) {
  const value = event.event_date ?? event.created_at;
  const normalizedValue = event.event_date ? `${value}T12:00:00` : value;

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(new Date(normalizedValue));
}

export function resolveAlbumCoverUrl(coverImage: string | null | undefined) {
  const trimmed = coverImage?.trim();

  if (!trimmed || isUploadingPlaceholderUrl(trimmed)) {
    return null;
  }

  return trimmed;
}
