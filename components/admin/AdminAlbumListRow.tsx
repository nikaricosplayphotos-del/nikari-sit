import type { Event } from "@/lib/types";
import { AlbumCoverMedia } from "@/components/gallery/AlbumCoverMedia";
import { AlbumSettingsMenu } from "@/components/admin/AlbumSettingsMenu";
import { ADMIN_ALBUM_COVER_QUALITY, ADMIN_ALBUM_COVER_SIZES } from "@/lib/photos/constants";
import { formatAlbumDate } from "@/lib/events/albumCover";

type AdminAlbumListRowProps = {
  event: Event;
  priority?: boolean;
  onViewAlbum?: (event: Event) => void;
  onDeleteRequest: (event: Event) => void;
  onEditRequest?: (event: Event) => void;
};

export function AdminAlbumListRow({
  event,
  priority = false,
  onViewAlbum,
  onDeleteRequest,
  onEditRequest
}: AdminAlbumListRowProps) {
  const isComingSoon = event.status === "coming_soon";

  return (
    <article className="group relative overflow-visible rounded-xl border border-foreground/10 bg-surface-card shadow-[0_12px_28px_rgba(0,0,0,0.24)] sm:rounded-2xl">
      <button
        type="button"
        onClick={() => onViewAlbum?.(event)}
        className="flex w-full items-center gap-3 px-3 py-3 text-left sm:gap-4 sm:px-4 sm:py-3.5"
        aria-label={`Ver fotos do álbum ${event.name}`}
      >
        <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-[var(--photo-mat)] sm:h-[4.75rem] sm:w-[3.75rem] sm:rounded-xl">
          <AlbumCoverMedia
            coverImage={event.cover_image}
            alt={event.name}
            priority={priority}
            quality={ADMIN_ALBUM_COVER_QUALITY}
            sizes={ADMIN_ALBUM_COVER_SIZES}
            imageClassName={`object-cover ${isComingSoon ? "grayscale opacity-55" : ""}`}
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2">
            <h2
              className="min-w-0 flex-1 truncate font-display text-xs font-black uppercase tracking-[0.08em] text-foreground sm:text-sm sm:tracking-[0.09em]"
              title={event.name}
            >
              {event.name}
            </h2>
            <span
              className={`shrink-0 rounded-full px-2 py-px text-[7px] font-bold uppercase tracking-[0.08em] sm:text-[8px] ${
                isComingSoon
                  ? "border border-foreground/20 bg-black/75 text-foreground/90"
                  : "border border-success/45 bg-black/75 text-success"
              }`}
            >
              {isComingSoon ? "Em breve" : "Publicado"}
            </span>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[9px] font-bold uppercase tracking-[0.1em] text-[var(--accent-bright)] sm:text-[10px]">
            <span className="text-foreground/72">{event.photo_count ?? 0} fotos</span>
            <span className="h-1 w-1 rounded-full bg-accent/45" />
            <span>{formatAlbumDate(event)}</span>
          </div>
        </div>
      </button>

      <AlbumSettingsMenu
        album={event}
        onDeleteRequest={onDeleteRequest}
        onEditRequest={onEditRequest}
        className="absolute right-2 top-2 sm:right-3 sm:top-3"
      />
    </article>
  );
}
