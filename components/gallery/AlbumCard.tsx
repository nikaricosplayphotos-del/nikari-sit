import Link from "next/link";
import type { Event } from "@/lib/types";
import { AlbumCoverMedia } from "@/components/gallery/AlbumCoverMedia";
import { formatAlbumDate } from "@/lib/events/albumCover";
import { publicInteractiveCardClass } from "@/lib/theme/layoutClasses";

const albumCardShellClass = `group glass-panel relative overflow-hidden rounded-lg border border-foreground/10 p-1 sm:rounded-xl sm:p-2 ${publicInteractiveCardClass}`;

export function AlbumCard({ event }: { event: Event }) {
  const href = `/${event.type === "ensaios" ? "ensaios" : "eventos"}?eventId=${event.id}`;
  const isComingSoon = event.status === "coming_soon";
  const content = (
    <>
      <div className="pointer-events-none absolute -right-20 -top-20 h-40 w-40 rounded-full bg-accent/10 blur-3xl transition group-hover:bg-accent/18" />
      <div className="relative aspect-[2/3] overflow-hidden rounded-md bg-surface-panel sm:rounded-lg">
        <AlbumCoverMedia
          coverImage={event.cover_image}
          alt={event.name}
          imageClassName={`object-cover ${isComingSoon ? "grayscale saturate-0 opacity-55" : "saturate-[0.96]"}`}
          placeholderClassName="bg-[radial-gradient(circle,var(--accent-tint-20),transparent_62%),linear-gradient(135deg,color-mix(in_srgb,var(--foreground)_6%,transparent),color-mix(in_srgb,var(--foreground)_1.5%,transparent))] font-display text-sm uppercase tracking-[0.28em] text-accent-soft/54"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[color-mix(in_srgb,var(--photo-mat)_92%,transparent)] via-[color-mix(in_srgb,var(--surface)_20%,transparent)] to-transparent" />
        {isComingSoon ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="rounded-full border border-foreground/20 bg-overlay-soft/80 px-2 py-0.5 font-display text-[7px] font-black uppercase tracking-[0.12em] text-foreground/90 shadow-[0_0_14px_rgba(0,0,0,0.28)] backdrop-blur-sm sm:px-4 sm:py-2 sm:text-[10px] sm:tracking-[0.18em]">
              Em breve
            </span>
          </div>
        ) : (
          <span className="absolute left-1.5 top-1.5 rounded-full bg-accent/90 px-1.5 py-px text-[7px] font-bold uppercase tracking-[0.08em] text-accent-ink sm:left-2 sm:top-2 sm:px-2 sm:py-0.5 sm:text-[8px]">
            Publicado
          </span>
        )}
      </div>

      <div className="px-0.5 pb-0.5 pt-1 sm:px-1.5 sm:pb-1.5 sm:pt-2">
        <p
          className={`truncate font-display text-[8px] font-black uppercase tracking-[0.08em] sm:text-sm sm:tracking-[0.1em] ${isComingSoon ? "text-foreground/56" : "text-gradient-steel"}`}
        >
          {event.name}
        </p>
        <div className="mt-0.5 flex flex-col gap-0.5 text-[6px] font-bold uppercase tracking-[0.1em] text-accent-soft/76 sm:mt-1.5 sm:text-[10px]">
          <span>{event.photo_count ?? 0} fotos</span>
          <span>{formatAlbumDate(event)}</span>
        </div>
      </div>
    </>
  );

  if (isComingSoon) {
    return <article className={`${albumCardShellClass} opacity-90`}>{content}</article>;
  }

  return (
    <Link href={href} prefetch className={`${albumCardShellClass} hover:border-accent/30`}>
      {content}
    </Link>
  );
}
