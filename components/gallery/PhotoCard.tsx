"use client";

import dynamic from "next/dynamic";
import { memo, useCallback } from "react";
import { PhotoAlbumTypeBadge } from "@/components/gallery/PhotoAlbumTypeBadge";
import { PhotoCardMedia } from "@/components/gallery/PhotoCardMedia";
import { PhotoCardMeta } from "@/components/gallery/PhotoCardMeta";
import { PhotoSelectCheckbox } from "@/components/gallery/PhotoSelectCheckbox";
import { useLightboxOpen } from "@/contexts/LightboxContext";
import { usePhotoIsSelected, usePhotoSelectionActions } from "@/contexts/PhotoSelectionContext";
import { getPhotoAspectStyle, getPhotoCardShellLayout } from "@/lib/photos/viewerLayout";
import { PHOTO_CARD_ASPECT_CLASS } from "@/lib/photos/constants";
import { photoToSelectionItem } from "@/lib/photos/selectionItem";
import { publicInteractiveCardClass } from "@/lib/theme/layoutClasses";
import { isAssignableThemeId } from "@/lib/themes/catalog";
import type { ThemeId } from "@/lib/themes/types";
import { PublishedThemeRoot } from "@/components/effect-lab/PublishedThemeRoot";
import type { Photo } from "@/lib/types";
import "@/collaborator/shared/collaborator-vitrine-inset-frame.css";

const CollaboratorLegendInsetFrame = dynamic(
  () => import("@/collaborator/shared/CollaboratorLegendInsetFrame").then((mod) => mod.CollaboratorLegendInsetFrame),
  { ssr: false }
);

const CelestialLilyPortraitFrame = dynamic(
  () =>
    import("@/collaborator/cosplayers/lily_cyber/CelestialLilyPortraitFrame").then(
      (mod) => mod.CelestialLilyPortraitFrame
    ),
  { ssr: false }
);

const VitrineThemeFrame = dynamic(
  () => import("@/collaborator/shared/VitrineThemeFrame").then((mod) => mod.VitrineThemeFrame),
  { ssr: false }
);

export type PhotoCardPortraitFrame = "celestial-lily" | "collaborator-inset";

/** Vitrine portrait frame + assigned theme (drives the border color/crest). */
export type PhotoCardPortraitFrameSpec = {
  frame: PhotoCardPortraitFrame;
  themeId?: string | null;
};

function PhotoCardComponent({
  photo,
  photos,
  photoIndex = 0,
  priority = false,
  enableSelection = true,
  showAlbumType = false,
  showVitrineLabel = false,
  portraitFrame,
  portraitFrameThemeId,
  portraitAspectClass,
  className = ""
}: {
  photo: Photo;
  photos: Photo[];
  photoIndex?: number;
  priority?: boolean;
  enableSelection?: boolean;
  showAlbumType?: boolean;
  /** Home vitrine: centered event name at the bottom of the card. */
  showVitrineLabel?: boolean;
  /** Moldura Colaborador retrato — resolvida por foto (ex.: Lily Cyber na vitrine). */
  portraitFrame?: PhotoCardPortraitFrame;
  /** Tema atribuído ao colaborador — colore a moldura da vitrine. */
  portraitFrameThemeId?: string | null;
  /** Override da proporção do slot retrato (padrão: 2:3). */
  portraitAspectClass?: string;
  className?: string;
}) {
  const open = useLightboxOpen();
  const { toggle } = usePhotoSelectionActions();
  const selected = usePhotoIsSelected(photo.id);
  const eventLabel = photo.events?.name ?? "Vitrine";
  const shell = getPhotoCardShellLayout(photo);
  const landscapeAspectStyle = shell.landscape ? getPhotoAspectStyle(photo) : undefined;
  const mediaShellClass = shell.landscape
    ? shell.shellClass
    : portraitAspectClass ?? shell.shellClass ?? PHOTO_CARD_ASPECT_CLASS;

  const handleOpen = useCallback(() => {
    open(photos, photoIndex);
  }, [open, photoIndex, photos]);

  const handleToggleSelection = useCallback(() => {
    toggle(photoToSelectionItem(photo));
  }, [photo, toggle]);

  const handleCardActivate = useCallback(() => {
    if (enableSelection) {
      handleToggleSelection();
      return;
    }

    handleOpen();
  }, [enableSelection, handleOpen, handleToggleSelection]);

  const useThemeVitrineFrame =
    showVitrineLabel &&
    !shell.landscape &&
    isAssignableThemeId(portraitFrameThemeId) &&
    portraitFrame !== "collaborator-inset";
  const useCelestialLilyFrame =
    portraitFrame === "celestial-lily" && !shell.landscape && !showVitrineLabel;
  const useCollaboratorInsetFrame =
    !useThemeVitrineFrame &&
    (portraitFrame === "celestial-lily" || portraitFrame === "collaborator-inset") &&
    !shell.landscape &&
    showVitrineLabel;

  const collaboratorCardClass = useThemeVitrineFrame
    ? "photo-card--theme-frame"
    : useCollaboratorInsetFrame
      ? "photo-card--collaborator-inset"
      : "";

  const mediaContent = (
    <>
      {showAlbumType ? <PhotoAlbumTypeBadge eventType={photo.events?.type} /> : null}

      {enableSelection ? (
        <PhotoSelectCheckbox
          checked={selected}
          onChange={handleToggleSelection}
          label={
            selected
              ? `Remover foto de ${eventLabel} da seleção`
              : `Selecionar foto de ${eventLabel}`
          }
          alwaysVisible
        />
      ) : null}

      {selected ? <div className="pointer-events-none absolute inset-0 z-10 bg-accent/8" aria-hidden /> : null}

      {useThemeVitrineFrame ? (
        <VitrineThemeFrame
          themeId={portraitFrameThemeId as string}
          photoSrc={photo.preview_url ?? photo.url}
        />
      ) : useCelestialLilyFrame ? (
        <CelestialLilyPortraitFrame>
          <PhotoCardMedia
            photo={photo}
            alt={eventLabel}
            priority={priority}
            loading={priority ? undefined : "lazy"}
            layout="fill"
            objectFit="cover"
            highQualityPreview={showVitrineLabel}
          />
        </CelestialLilyPortraitFrame>
      ) : (
        <PhotoCardMedia
          photo={photo}
          alt={eventLabel}
          priority={priority}
          loading={priority ? undefined : "lazy"}
          objectFit="cover"
          highQualityPreview={showVitrineLabel}
        />
      )}

      {showVitrineLabel ? (
        <div className="photo-card__vitrine-scrim absolute inset-0 z-[1] bg-gradient-to-t from-[color-mix(in_srgb,var(--photo-mat)_92%,transparent)] via-[color-mix(in_srgb,var(--photo-mat)_20%,transparent)] to-transparent" />
      ) : null}
    </>
  );

  const frameThemeId = isAssignableThemeId(portraitFrameThemeId) ? (portraitFrameThemeId as ThemeId) : null;

  const cardInner = (
    <>
      <div
        className={`photo-card__media-shell relative overflow-hidden bg-[var(--photo-mat)] ${shell.landscape ? mediaShellClass : `w-full ${mediaShellClass}`}`}
        style={landscapeAspectStyle}
      >
        {mediaContent}
      </div>

      {useCollaboratorInsetFrame ? (
        <div className="photo-card__collaborator-frame pointer-events-none absolute inset-0 z-20">
          <CollaboratorLegendInsetFrame footerLabel={eventLabel} themeId={portraitFrameThemeId} />
        </div>
      ) : null}

      {showVitrineLabel ? (
        <div
          className={`absolute inset-x-0 bottom-0 p-1.5 sm:p-2.5 ${useCollaboratorInsetFrame ? "z-30" : "z-10"}`}
        >
          <PhotoCardMeta eventLabel={eventLabel} />
        </div>
      ) : null}
    </>
  );

  return (
    <article
      className={`group glass-panel relative overflow-hidden rounded-lg ${publicInteractiveCardClass} hover:border-accent/30 sm:rounded-xl ${shell.landscape ? "photo-card--landscape" : "w-full"} ${shell.gridClass} ${selected ? "border-accent/40 ring-1 ring-accent/20" : ""} ${collaboratorCardClass} ${className}`}
    >
      <button
        type="button"
        onClick={handleCardActivate}
        className={`relative block text-left ${shell.landscape ? "" : "h-full w-full"}`}
        aria-label={
          enableSelection
            ? selected
              ? `Remover foto de ${eventLabel} da seleção`
              : `Selecionar foto de ${eventLabel}`
            : `Visualizar foto de ${eventLabel}`
        }
      >
        {frameThemeId ? (
          <PublishedThemeRoot themeId={frameThemeId} className="contents">
            {cardInner}
          </PublishedThemeRoot>
        ) : (
          cardInner
        )}
      </button>
    </article>
  );
}

export const PhotoCard = memo(PhotoCardComponent);
