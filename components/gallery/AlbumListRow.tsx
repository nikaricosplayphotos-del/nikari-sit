import Link from "next/link";
import type { Event } from "@/lib/types";
import { AlbumCoverMedia } from "@/components/gallery/AlbumCoverMedia";
import { formatAlbumDate } from "@/lib/events/albumCover";
import { publicInteractiveCardClass } from "@/lib/theme/layoutClasses";

const albumRowShellClass = `group glass-panel relative flex items-center gap-3 overflow-hidden rounded-xl border border-foreground/10 p-2 sm:gap-4 sm:rounded-2xl sm:p-3 ${publicInteractiveCardClass}`;

export function AlbumListRow({ event }: { event: Event }) {
  const href = `/${event.type === "ensaios" ? "ensaios" : "eventos"}?eventId=${event.id}`;
  const isComingSoon = event.status === "coming_soon";

  const content = (
    <>
      <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-surface-panel sm:h-[4.75rem] sm:w-[3.75rem] sm:rounded-xl">
        <AlbumCoverMedia
          coverImage={event.cover_image}
          alt={event.name}
          imageClassName={`object-cover ${isComingSoon ? "grayscale saturate-0 opacity-55" : "saturate-[0.96]"}`}
          placeholderClassName="bg-[radial-gradient(circle,var(--accent-tint-20),transparent_62%),linear-gradient(135deg,color-mix(in_srgb,var(--foreground)_6%,transparent),color-mix(in_srgb,var(--foreground)_1.5%,transparent))] font-display text-[8px] uppercase tracking-[0.22em] text-accent-soft/54"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[color-mix(in_srgb,var(--photo-mat)_80%,transparent)] via-transparent to-transparent" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-2">
          <p
            className={`min-w-0 flex-1 truncate font-display text-xs font-black uppercase tracking-[0.08em] sm:text-sm sm:tracking-[0.1em] ${
              isComingSoon ? "text-foreground/56" : "text-gradient-steel"
            }`}
          >
            {event.name}
          </p>
          <span
            className={`shrink-0 rounded-full px-2 py-px text-[7px] font-bold uppercase tracking-[0.08em] sm:text-[8px] ${
              isComingSoon
                ? "border border-foreground/20 bg-overlay-soft/80 text-foreground/78"
                : "bg-accent/90 text-accent-ink"
            }`}
          >
            {isComingSoon ? "Em breve" : "Publicado"}
          </span>
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.1em] text-accent-soft/76 sm:mt-1.5 sm:gap-2 sm:text-[10px]">
          <span>{event.photo_count ?? 0} fotos</span>
          <span className="h-1 w-1 rounded-full bg-accent/35" />
          <span>{formatAlbumDate(event)}</span>
        </div>
      </div>
    </>
  );

  if (isComingSoon) {
    return <article className={`${albumRowShellClass} opacity-90`}>{content}</article>;
  }

  return (
    <Link href={href} className={`${albumRowShellClass} hover:border-accent/30`}>
      {content}
    </Link>
  );
}
