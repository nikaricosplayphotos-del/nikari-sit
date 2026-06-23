"use client";

import Link from "next/link";
import { useMemo } from "react";
import { GalleryGrid } from "@/components/gallery/GalleryGrid";
import { useAuth } from "@/hooks/useAuth";
import { createVitrinePortraitFrameResolver } from "@/collaborator/shared/resolveVitrinePortraitFrameForPhoto";
import type { Photo } from "@/lib/types";

type HomeRecentGalleryProps = {
  photos: Photo[];
  /** slug do cosplayer → tema atribuído (define a borda da vitrine). */
  themeBySlug?: Record<string, string | null>;
};

export function HomeRecentGallery({ photos, themeBySlug = {} }: HomeRecentGalleryProps) {
  const { isAdmin, isLoading } = useAuth();
  const portraitFrameForPhoto = useMemo(
    () => createVitrinePortraitFrameResolver(themeBySlug),
    [themeBySlug]
  );

  return (
    <section className="section-cv-auto section-shell py-20 md:py-24">
      <div className="flex items-end justify-between gap-6">
        <div>
          <p className="font-display text-[11px] font-black uppercase tracking-[0.34em] text-accent">Destaques</p>
          <h2 className="mt-3 font-display text-3xl font-black uppercase tracking-[0.08em] text-foreground md:text-5xl">
            Vitrine
          </h2>
        </div>
        {!isLoading && isAdmin ? (
          <Link
            href="/admin/vitrine"
            className="nikari-nav-pill shrink-0 rounded-2xl border border-accent/35 bg-accent/10 px-4 py-2.5 font-display text-[10px] font-bold uppercase tracking-[0.16em] text-accent transition hover:border-accent/50 hover:bg-accent/15 sm:px-5 sm:py-3 sm:text-[11px] sm:tracking-[0.18em]"
          >
            Reordenar
          </Link>
        ) : null}
      </div>

      <div className="mt-10">
        <GalleryGrid
          photos={photos}
          allowSelection={false}
          showVitrineLabel
          portraitFrameForPhoto={portraitFrameForPhoto}
          emptyTitle="Vitrine vazia"
          emptyDescription="Assim que o admin enviar fotos pela Vitrine, elas aparecerão aqui."
        />
      </div>
    </section>
  );
}
