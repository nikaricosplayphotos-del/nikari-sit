"use client";

import { memo } from "react";
import { PhotoImage } from "@/components/gallery/PhotoImage";
import {
  PHOTO_CARD_PREVIEW_SIZES_DESKTOP,
  PHOTO_THUMB_SIZES_LANDSCAPE_CARD,
  PHOTO_VITRINE_PREVIEW_QUALITY,
  PHOTO_VITRINE_PREVIEW_SIZES
} from "@/lib/photos/constants";
import { getPhotoAspectRatio, isLandscapePhoto } from "@/lib/photos/viewerLayout";
import type { Photo } from "@/lib/types";

/** Gallery card slot follows each photo's aspect ratio (fallback 2:3). */
const PHOTO_CARD_FALLBACK_ASPECT_RATIO = 2 / 3;

function shouldCoverPhotoCard(photo: Pick<Photo, "width" | "height">) {
  return getPhotoAspectRatio(photo) >= PHOTO_CARD_FALLBACK_ASPECT_RATIO;
}

type PhotoCardMediaProps = {
  photo: Photo;
  alt: string;
  priority?: boolean;
  loading?: "lazy" | "eager";
  sizes?: string;
  layout?: "card" | "fill";
  objectFit?: "cover" | "contain";
  /** Home vitrine — preview HD (mobile + desktop). */
  highQualityPreview?: boolean;
};

export const PhotoCardMedia = memo(function PhotoCardMedia({
  photo,
  alt,
  priority,
  loading,
  sizes,
  layout = "card",
  objectFit,
  highQualityPreview = false
}: PhotoCardMediaProps) {
  const landscape = isLandscapePhoto(photo);
  const useFillLayout = layout === "fill";
  const isLandscapeCard = layout === "card" && landscape;
  const useResponsiveLandscapeFit = useFillLayout && landscape && objectFit == null;
  const resolvedObjectFit =
    objectFit ??
    (useFillLayout
      ? landscape
        ? "cover"
        : "contain"
      : landscape
        ? "cover"
        : shouldCoverPhotoCard(photo)
          ? "cover"
          : "contain");
  const objectFitClass = useResponsiveLandscapeFit
    ? "object-cover md:object-contain"
    : resolvedObjectFit === "contain"
      ? "object-contain"
      : "object-cover";

  return (
    <PhotoImage
      photo={photo}
      alt={alt}
      fill
      priority={priority}
      loading={loading}
      sizes={
        sizes ??
        (highQualityPreview
          ? PHOTO_VITRINE_PREVIEW_SIZES
          : isLandscapeCard
            ? PHOTO_THUMB_SIZES_LANDSCAPE_CARD
            : PHOTO_CARD_PREVIEW_SIZES_DESKTOP)
      }
      quality={highQualityPreview ? PHOTO_VITRINE_PREVIEW_QUALITY : undefined}
      variant="preview"
      objectFit={useResponsiveLandscapeFit ? undefined : resolvedObjectFit}
      className={objectFitClass}
    />
  );
});
