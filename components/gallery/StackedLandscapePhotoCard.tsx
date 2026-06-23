"use client";

import { memo, useCallback } from "react";
import { PhotoAlbumTypeBadge } from "@/components/gallery/PhotoAlbumTypeBadge";
import { PhotoCardMedia } from "@/components/gallery/PhotoCardMedia";
import { PhotoCardMeta } from "@/components/gallery/PhotoCardMeta";
import { PhotoSelectCheckbox } from "@/components/gallery/PhotoSelectCheckbox";
import { useLightboxOpen } from "@/contexts/LightboxContext";
import { usePhotoIsSelected, usePhotoSelectionActions } from "@/contexts/PhotoSelectionContext";
import { PHOTO_CARD_ASPECT_CLASS } from "@/lib/photos/constants";
import { photoToSelectionItem } from "@/lib/photos/selectionItem";
import { publicInteractiveCardClass } from "@/lib/theme/layoutClasses";
import type { Photo } from "@/lib/types";

type StackedLandscapePhotoCardProps = {
  photos: [Photo, Photo];
  indices: [number, number];
  allPhotos: Photo[];
  priority?: boolean;
  enableSelection?: boolean;
  showAlbumType?: boolean;
  showVitrineLabel?: boolean;
};

function StackedLandscapePhotoSlot({
  photo,
  photoIndex,
  allPhotos,
  priority,
  enableSelection,
  highQualityPreview = false
}: {
  photo: Photo;
  photoIndex: number;
  allPhotos: Photo[];
  priority: boolean;
  enableSelection: boolean;
  highQualityPreview?: boolean;
}) {
  const open = useLightboxOpen();
  const { toggle } = usePhotoSelectionActions();
  const selected = usePhotoIsSelected(photo.id);
  const slotLabel = photo.events?.name ?? "Vitrine";

  const handleOpen = useCallback(() => {
    open(allPhotos, photoIndex);
  }, [allPhotos, open, photoIndex]);

  const handleToggle = useCallback(() => {
    toggle(photoToSelectionItem(photo));
  }, [photo, toggle]);

  const handleActivate = useCallback(() => {
    if (enableSelection) {
      handleToggle();
      return;
    }

    handleOpen();
  }, [enableSelection, handleOpen, handleToggle]);

  return (
    <div className="group/slot relative min-h-0 flex-1 overflow-hidden">
      <button
        type="button"
        onClick={handleActivate}
        className="relative block h-full w-full text-left"
        aria-label={
          enableSelection
            ? selected
              ? `Remover foto de ${slotLabel} da seleção`
              : `Selecionar foto de ${slotLabel}`
            : `Visualizar foto de ${slotLabel}`
        }
      >
        {enableSelection ? (
          <PhotoSelectCheckbox
            checked={selected}
            onChange={handleToggle}
            label={
              selected
                ? `Remover foto de ${slotLabel} da seleção`
                : `Selecionar foto de ${slotLabel}`
            }
            alwaysVisible
          />
        ) : null}

        {selected ? <div className="pointer-events-none absolute inset-0 z-10 bg-accent/8" aria-hidden /> : null}

        <PhotoCardMedia
          photo={photo}
          alt={slotLabel}
          priority={priority}
          loading={priority ? undefined : "lazy"}
          objectFit="cover"
          highQualityPreview={highQualityPreview}
        />
      </button>
    </div>
  );
}

function StackedLandscapePhotoCardComponent({
  photos,
  indices,
  allPhotos,
  priority = false,
  enableSelection = true,
  showAlbumType = false,
  showVitrineLabel = false
}: StackedLandscapePhotoCardProps) {
  const [topPhoto, bottomPhoto] = photos;
  const topSelected = usePhotoIsSelected(topPhoto.id);
  const bottomSelected = usePhotoIsSelected(bottomPhoto.id);
  const selected = topSelected || bottomSelected;
  const eventLabel = bottomPhoto.events?.name ?? topPhoto.events?.name ?? "Vitrine";

  return (
    <article
      className={`group glass-panel relative w-full overflow-hidden rounded-lg ${publicInteractiveCardClass} hover:border-accent/30 sm:rounded-xl ${
        selected ? "border-accent/40 ring-1 ring-accent/20" : ""
      }`}
    >
      <div className={`relative w-full overflow-hidden bg-[var(--photo-mat)] ${PHOTO_CARD_ASPECT_CLASS}`}>
        {showAlbumType ? (
          <PhotoAlbumTypeBadge eventType={topPhoto.events?.type ?? bottomPhoto.events?.type} />
        ) : null}

        <div className="absolute inset-0 flex flex-col gap-px bg-foreground/10">
          {photos.map((photo, slotIndex) => (
            <StackedLandscapePhotoSlot
              key={photo.id}
              photo={photo}
              photoIndex={indices[slotIndex]}
              allPhotos={allPhotos}
              priority={priority && slotIndex === 0}
              enableSelection={enableSelection}
              highQualityPreview={showVitrineLabel}
            />
          ))}
        </div>

        {showVitrineLabel ? (
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[color-mix(in_srgb,var(--photo-mat)_92%,transparent)] via-[color-mix(in_srgb,var(--photo-mat)_20%,transparent)] to-transparent" />
        ) : null}
      </div>

      {showVitrineLabel ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-1.5 sm:p-2.5">
          <PhotoCardMeta eventLabel={eventLabel} />
        </div>
      ) : null}
    </article>
  );
}

export const StackedLandscapePhotoCard = memo(StackedLandscapePhotoCardComponent);
