"use client";

import { useMemo } from "react";
import type { PhotoCardPortraitFrameSpec } from "@/components/gallery/PhotoCard";
import type { GalleryPhotoCountTone } from "@/components/gallery/GalleryPhotoCountBadge";
import type { Photo } from "@/lib/types";
import { EmptyState } from "@/components/ui/EmptyState";
import { PhotoCard } from "@/components/gallery/PhotoCard";
import { PublicGalleryBoundary } from "@/components/gallery/PublicGalleryBoundary";
import { GallerySelectionToolbar } from "@/components/gallery/GallerySelectionToolbar";
import { buildGalleryGridItems } from "@/lib/photos/galleryGridItems";
import { useGalleryGridColumns } from "@/hooks/useGalleryGridColumns";
import { usePhotoSelectionMode } from "@/contexts/PhotoSelectionContext";
import { galleryGridClass, galleryShellClass } from "@/lib/theme/layoutClasses";

type GalleryGridProps = {
  photos: Photo[];
  lightboxPhotos?: Photo[];
  emptyTitle?: string;
  emptyDescription?: string;
  /** When false, hides selection UI entirely (e.g. home vitrine). */
  allowSelection?: boolean;
  showAlbumType?: boolean;
  /** Home vitrine: show centered event name on cards. */
  showVitrineLabel?: boolean;
  /** Moldura retrato Colaborador por foto (resolvida pelo tema atribuído na vitrine). */
  portraitFrameForPhoto?: (photo: Photo) => PhotoCardPortraitFrameSpec | undefined;
  /** Override da proporção dos cards retrato (padrão global: 2:3). */
  portraitAspectClass?: string;
  /** Contagem exibida na barra da galeria (perfil de cosplayer). */
  photoCount?: number;
  photoCountTone?: GalleryPhotoCountTone;
  /** Override do container externo da grade (ex.: perfil de usuário alinhado ao header). */
  shellClassName?: string;
  /** Álbuns paginados já vêm empacotados — não reordenar de novo. */
  skipReorder?: boolean;
};

export function GalleryGrid({
  photos,
  lightboxPhotos,
  emptyTitle = "Nenhuma foto encontrada",
  emptyDescription = "Assim que novas imagens forem publicadas, elas aparecerão nesta galeria.",
  allowSelection = true,
  showAlbumType = false,
  showVitrineLabel = false,
  portraitFrameForPhoto,
  portraitAspectClass,
  photoCount,
  photoCountTone,
  shellClassName,
  skipReorder = false
}: GalleryGridProps) {
  if (!photos.length) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <PublicGalleryBoundary>
      <GalleryGridContent
        photos={photos}
        lightboxPhotos={lightboxPhotos}
        allowSelection={allowSelection}
        showAlbumType={showAlbumType}
        showVitrineLabel={showVitrineLabel}
        portraitFrameForPhoto={portraitFrameForPhoto}
        portraitAspectClass={portraitAspectClass}
        photoCount={photoCount}
        photoCountTone={photoCountTone}
        shellClassName={shellClassName}
        skipReorder={skipReorder}
      />
    </PublicGalleryBoundary>
  );
}

function GalleryGridContent({
  photos,
  lightboxPhotos,
  allowSelection,
  showAlbumType,
  showVitrineLabel,
  portraitFrameForPhoto,
  portraitAspectClass,
  photoCount,
  photoCountTone,
  shellClassName,
  skipReorder = false
}: Omit<GalleryGridProps, "emptyTitle" | "emptyDescription">) {
  const gridColumns = useGalleryGridColumns();
  const selectionMode = usePhotoSelectionMode();
  const enableSelection = allowSelection && selectionMode;
  const lightboxList = lightboxPhotos ?? photos;
  const lightboxIndexById = useMemo(
    () => new Map(lightboxList.map((photo, index) => [photo.id, index])),
    [lightboxList]
  );
  const gridItems = useMemo(
    () =>
      buildGalleryGridItems(photos, (photo) => lightboxIndexById.get(photo.id) ?? 0, {
        columns: gridColumns,
        skipReorder
      }),
    [gridColumns, lightboxIndexById, photos, skipReorder]
  );

  return (
    <>
      {allowSelection && photos.length ? (
        <GallerySelectionToolbar photoCount={photoCount} photoCountTone={photoCountTone} />
      ) : null}
      <div className={shellClassName ?? galleryShellClass}>
        <div className={galleryGridClass}>
          {gridItems.map((item, itemIndex) => {
            const portraitFrameSpec = portraitFrameForPhoto?.(item.photo);

            return (
              <PhotoCard
                key={item.photo.id}
                photo={item.photo}
                photos={lightboxList}
                photoIndex={item.lightboxIndex}
                priority={itemIndex < 4}
                enableSelection={enableSelection}
                showAlbumType={showAlbumType}
                showVitrineLabel={showVitrineLabel}
                portraitFrame={portraitFrameSpec?.frame}
                portraitFrameThemeId={portraitFrameSpec?.themeId}
                portraitAspectClass={portraitAspectClass}
              />
            );
          })}
        </div>
      </div>
    </>
  );
}
