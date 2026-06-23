"use client";

import { useState } from "react";
import type { Event } from "@/lib/types";
import { AlbumSettingsMenu } from "@/components/admin/AlbumSettingsMenu";
import { DeleteAlbumDialog } from "@/components/admin/DeleteAlbumDialog";
import { AlbumCoverMedia } from "@/components/gallery/AlbumCoverMedia";
import { ADMIN_ALBUM_COVER_QUALITY, ADMIN_ALBUM_COVER_SIZES } from "@/lib/photos/constants";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatAlbumDate } from "@/lib/events/albumCover";

type AdminAlbumGridProps = {
  events: Event[];
  onCreateAlbum?: () => void;
  onViewAlbum?: (event: Event) => void;
  onEditAlbum?: (event: Event) => void;
};

const ALBUM_GRID_CLASS =
  "grid grid-cols-2 gap-2.5 sm:gap-3 sm:justify-items-start sm:[grid-template-columns:repeat(auto-fill,9.5rem)] md:[grid-template-columns:repeat(auto-fill,10.5rem)] lg:[grid-template-columns:repeat(auto-fill,15.5rem)] xl:[grid-template-columns:repeat(auto-fill,16.5rem)]";

export function AdminAlbumGrid({ events, onCreateAlbum, onViewAlbum, onEditAlbum }: AdminAlbumGridProps) {
  const [albumToDelete, setAlbumToDelete] = useState<Event | null>(null);

  if (!events.length) {
    return onCreateAlbum ? (
      <div className={ALBUM_GRID_CLASS}>
        <button
          type="button"
          onClick={onCreateAlbum}
          className="flex aspect-[4/5] w-full flex-col items-center justify-center rounded-xl border border-dashed border-foreground/12 bg-foreground/[0.015] text-foreground/28 transition hover:border-accent/45 hover:bg-accent/5 hover:text-accent sm:rounded-2xl"
        >
          <span className="text-2xl leading-none sm:text-3xl">+</span>
          <span className="mt-2 text-[10px] font-bold uppercase tracking-[0.14em] sm:mt-3 sm:text-xs sm:tracking-[0.18em]">Novo álbum</span>
        </button>
      </div>
    ) : (
      <EmptyState
        title="Nenhum álbum cadastrado"
        description="Crie o primeiro álbum pelo formulário ao lado. Depois ele aparecerá nesta lista."
      />
    );
  }

  return (
    <>
      <div className={ALBUM_GRID_CLASS}>
        {events.map((event, index) => {
          const isComingSoon = event.status === "coming_soon";

          return (
            <article
              key={event.id}
              className="group relative w-full overflow-visible rounded-xl border border-foreground/10 bg-surface-card shadow-[0_12px_28px_rgba(0,0,0,0.24)] sm:rounded-2xl"
            >
              <button
                type="button"
                onClick={() => onViewAlbum?.(event)}
                className="block w-full text-left"
                aria-label={`Ver fotos do álbum ${event.name}`}
              >
                <div className="relative aspect-[4/5] overflow-hidden rounded-t-xl bg-[var(--photo-mat)] sm:rounded-t-2xl">
                  <AlbumCoverMedia
                    coverImage={event.cover_image}
                    alt={event.name}
                    priority={index < 4}
                    quality={ADMIN_ALBUM_COVER_QUALITY}
                    sizes={ADMIN_ALBUM_COVER_SIZES}
                    imageClassName={`object-cover ${isComingSoon ? "grayscale opacity-55" : ""}`}
                  />
                  {isComingSoon ? (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="rounded-full border border-foreground/20 bg-black/75 px-3 py-1.5 font-display text-[9px] font-black uppercase tracking-[0.16em] text-foreground/90 shadow-[0_0_20px_rgba(0,0,0,0.45)] backdrop-blur-sm sm:px-4 sm:py-2 sm:text-[10px] sm:tracking-[0.18em]">
                        Em breve
                      </span>
                    </div>
                  ) : (
                    <span className="absolute left-1.5 top-1.5 rounded-full border border-success/45 bg-black/75 px-1.5 py-px text-[7px] font-bold uppercase tracking-[0.08em] text-success shadow-[0_2px_8px_rgba(0,0,0,0.35)] backdrop-blur-sm sm:left-2 sm:top-2 sm:px-2 sm:py-0.5 sm:text-[8px] lg:text-[9px]">
                      Publicado
                    </span>
                  )}
                </div>
                <div className="border-t border-foreground/10 px-2.5 pb-2.5 pt-2.5 text-center sm:px-3 sm:pb-3 sm:pt-3 lg:px-4 lg:pb-4 lg:pt-3.5">
                  <h2
                    className="truncate font-display text-[11px] font-black uppercase tracking-[0.08em] text-foreground sm:text-sm sm:tracking-[0.09em] lg:text-base lg:tracking-[0.1em]"
                    title={event.name}
                  >
                    {event.name}
                  </h2>
                  <div className="mt-2 flex flex-col items-center gap-1 rounded-lg border border-foreground/10 bg-black/25 px-2 py-2 sm:mt-2.5 sm:rounded-xl sm:px-3 sm:py-2.5 lg:mt-3 lg:gap-1.5 lg:rounded-2xl lg:px-4 lg:py-3">
                    <span className="text-[9px] font-black uppercase tracking-[0.12em] text-foreground/72 sm:text-[10px] lg:text-[11px] lg:tracking-[0.14em]">
                      {event.photo_count ?? 0} fotos
                    </span>
                    <span className="h-px w-8 bg-gradient-to-r from-transparent via-accent/55 to-transparent lg:w-10" />
                    <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-[var(--accent-bright)] sm:text-[10px] lg:text-[11px] lg:tracking-[0.12em]">
                      {formatAlbumDate(event)}
                    </span>
                  </div>
                </div>
              </button>

              <AlbumSettingsMenu
                album={event}
                onDeleteRequest={setAlbumToDelete}
                onEditRequest={onEditAlbum}
                className="absolute right-1.5 top-1.5 sm:right-2 sm:top-2"
              />
            </article>
          );
        })}
      </div>

      <DeleteAlbumDialog album={albumToDelete} onClose={() => setAlbumToDelete(null)} />
    </>
  );
}
