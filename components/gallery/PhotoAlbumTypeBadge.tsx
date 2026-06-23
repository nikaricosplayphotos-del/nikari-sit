import { getEventTypeBadgeClass, getEventTypeLabel } from "@/lib/photos/eventTypeLabel";
import type { EventType } from "@/lib/types";

type PhotoAlbumTypeBadgeProps = {
  eventType?: EventType | null;
};

export function PhotoAlbumTypeBadge({ eventType }: PhotoAlbumTypeBadgeProps) {
  return (
    <span
      className={`pointer-events-none absolute left-1.5 top-1.5 z-20 rounded-full border px-1.5 py-px text-[5px] font-black uppercase tracking-[0.12em] shadow-[0_2px_10px_rgba(0,0,0,0.35)] backdrop-blur-sm sm:left-2 sm:top-2.5 sm:px-2 sm:py-0.5 sm:text-[6px] ${getEventTypeBadgeClass(eventType)}`}
    >
      {getEventTypeLabel(eventType)}
    </span>
  );
}
