"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { GalleryGrid } from "@/components/gallery/GalleryGrid";
import { buildAlbumGalleryPages } from "@/lib/photos/albumGalleryPages";
import { useGalleryGridColumns } from "@/hooks/useGalleryGridColumns";
import type { Photo } from "@/lib/types";

type AlbumPaginatedGalleryProps = {
  photos: Photo[];
  emptyDescription?: string;
};

export function AlbumPaginatedGallery({ photos, emptyDescription }: AlbumPaginatedGalleryProps) {
  const [page, setPage] = useState(1);
  const gridColumns = useGalleryGridColumns();
  const albumPages = useMemo(
    () => buildAlbumGalleryPages(photos, undefined, gridColumns),
    [gridColumns, photos]
  );
  const totalPages = Math.max(1, albumPages.length);
  const safePage = Math.min(page, totalPages);
  const pagePhotos = albumPages[safePage - 1] ?? [];

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const goToPage = useCallback(
    (nextPage: number) => {
      const clamped = Math.min(Math.max(1, nextPage), totalPages);
      setPage(clamped);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [totalPages]
  );

  if (!photos.length) {
    return (
      <GalleryGrid photos={photos} emptyDescription={emptyDescription} />
    );
  }

  return (
    <>
      <GalleryGrid
        photos={pagePhotos}
        lightboxPhotos={photos}
        emptyDescription={emptyDescription}
        skipReorder
      />

      {totalPages > 1 ? (
        <nav
          className="mx-auto mt-8 flex w-full max-w-4xl flex-wrap items-center justify-center gap-3 lg:max-w-5xl"
          aria-label="Paginação do álbum"
        >
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => goToPage(safePage - 1)}
            className="rounded-full border border-foreground/10 bg-surface-card/60 px-4 py-2 text-[10px] font-black uppercase tracking-[0.14em] text-foreground/70 transition hover:border-accent/35 hover:text-accent-soft disabled:cursor-not-allowed disabled:opacity-35"
          >
            Anterior
          </button>

          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-foreground/40">
            Página {safePage} de {totalPages}
          </p>

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => goToPage(safePage + 1)}
            className="rounded-full border border-foreground/10 bg-surface-card/60 px-4 py-2 text-[10px] font-black uppercase tracking-[0.14em] text-foreground/70 transition hover:border-accent/35 hover:text-accent-soft disabled:cursor-not-allowed disabled:opacity-35"
          >
            Próxima
          </button>
        </nav>
      ) : null}
    </>
  );
}
