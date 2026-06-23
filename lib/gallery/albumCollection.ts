import type { Event, EventStatus } from "@/lib/types";

export type AlbumStatusFilter = "all" | EventStatus;

export type AlbumViewMode = "grid" | "list";

export const ALBUM_VIEW_MODE_STORAGE_KEY = "nikari-album-view-mode";

export function filterAlbumsByStatus(events: Event[], filter: AlbumStatusFilter) {
  if (filter === "all") {
    return events;
  }

  return events.filter((event) => event.status === filter);
}

function albumSortValue(event: Event) {
  const raw = event.event_date ? `${event.event_date}T12:00:00` : event.created_at;
  const time = new Date(raw).getTime();
  return Number.isNaN(time) ? 0 : time;
}

/** Ordena os álbuns pela data (event_date, com fallback em created_at), mais recente primeiro. */
export function sortAlbumsByDateDesc(events: Event[]) {
  return [...events].sort((a, b) => albumSortValue(b) - albumSortValue(a));
}
