"use client";

import Image, { type ImageProps } from "next/image";
import { useEffect, useState } from "react";
import { useAdaptivePreviewSizes } from "@/hooks/useAdaptivePreviewSizes";
import { useMobileViewport } from "@/hooks/useMobileViewport";
import {
  PHOTO_FULL_QUALITY,
  PHOTO_PREVIEW_QUALITY,
  PHOTO_THUMB_QUALITY,
  PHOTO_THUMB_SIZES,
  PHOTO_THUMB_SIZES_MOBILE,
  PHOTO_VIEWER_SIZES
} from "@/lib/photos/constants";
import {
  getPhotoFullUrl,
  getPhotoPreviewUrl,
  getPhotoThumbnailUrl,
  type PhotoUrlFields
} from "@/lib/photos/urls";
import type { Photo } from "@/lib/types";

type PhotoImageVariant = "thumb" | "preview" | "full" | "viewer";

type PhotoImageProps = Omit<ImageProps, "src" | "alt"> & {
  photo: Pick<Photo, "url" | "preview_url" | "width" | "height"> & Pick<PhotoUrlFields, "thumbnail_key">;
  alt: string;
  /** thumb = grid, preview = transição HD, full/viewer = lightbox original */
  variant?: PhotoImageVariant;
  objectFit?: "cover" | "contain";
};

function resolveVariant(variant: PhotoImageVariant): "thumb" | "preview" | "full" {
  return variant === "viewer" ? "full" : variant;
}

function resolveImageQuality(quality: ImageProps["quality"] | undefined, fallback: number): number {
  if (quality == null) {
    return fallback;
  }

  return typeof quality === "number" ? quality : Number(quality);
}

type SharedImageRenderProps = {
  alt: string;
  objectFit: "cover" | "contain";
  fillClassName: string;
  onLoad?: ImageProps["onLoad"];
  onError?: ImageProps["onError"];
  className?: string;
  quality: number;
  sizes: string;
  unoptimized: boolean;
  priority?: boolean;
  loading?: ImageProps["loading"];
  fetchPriority?: ImageProps["fetchPriority"];
};

function renderFillImage(src: string, props: SharedImageRenderProps) {
  const { objectFit, fillClassName, onLoad, onError, className, quality, sizes, unoptimized, alt, priority, loading, fetchPriority } =
    props;

  return (
    <Image
      src={src}
      alt={alt}
      quality={quality}
      sizes={sizes}
      unoptimized={unoptimized}
      fill
      priority={priority}
      loading={loading}
      fetchPriority={fetchPriority}
      decoding="async"
      className={fillClassName}
      style={{ objectFit }}
      onLoad={onLoad}
      onError={onError}
    />
  );
}

function PhotoFullImage({
  photo,
  alt,
  objectFit,
  className,
  onLoad,
  quality,
  sizes,
  unoptimized,
  priority,
  loading,
  fetchPriority,
  ...props
}: PhotoImageProps & { objectFit: "cover" | "contain" }) {
  const fullSrc = getPhotoFullUrl(photo) ?? "";
  const previewSrc = getPhotoPreviewUrl(photo);
  const placeholderSrc = previewSrc && previewSrc !== fullSrc ? previewSrc : null;
  const [isFullLoaded, setIsFullLoaded] = useState(false);

  useEffect(() => {
    setIsFullLoaded(false);
  }, [fullSrc, photo.preview_url, photo.url]);

  const resolvedSizes = sizes ?? PHOTO_VIEWER_SIZES;
  const resolvedQuality = resolveImageQuality(quality, PHOTO_FULL_QUALITY);
  const resolvedUnoptimized = unoptimized ?? true;
  const baseFillClass = [
    "absolute inset-0 h-full w-full max-w-none object-center",
    objectFit === "contain" ? "object-contain" : "object-cover"
  ].join(" ");

  const handleFullLoad: NonNullable<ImageProps["onLoad"]> = (event) => {
    setIsFullLoaded(true);
    onLoad?.(event);
  };

  const handleFullError: NonNullable<ImageProps["onError"]> = (event) => {
    setIsFullLoaded(true);
    onLoad?.(event);
  };

  if (!fullSrc) {
    return <div className="absolute inset-0 bg-surface-card" aria-hidden />;
  }

  const fullClassName = [baseFillClass, "transition-opacity duration-300", isFullLoaded ? "opacity-100" : "opacity-0", className]
    .filter(Boolean)
    .join(" ");

  const placeholderClassName = [baseFillClass, "opacity-100 saturate-[0.98]", className].filter(Boolean).join(" ");

  return (
    <>
      {placeholderSrc && !isFullLoaded ? (
        <Image
          src={placeholderSrc}
          alt=""
          aria-hidden
          quality={PHOTO_PREVIEW_QUALITY}
          sizes={resolvedSizes}
          unoptimized={false}
          fill
          priority={priority}
          loading={loading}
          fetchPriority={fetchPriority}
          decoding="async"
          className={placeholderClassName}
          style={{ objectFit }}
          onLoad={onLoad}
          onError={() => setIsFullLoaded(true)}
        />
      ) : null}
      {renderFillImage(fullSrc, {
        alt,
        objectFit,
        fillClassName: fullClassName,
        onLoad: handleFullLoad,
        onError: handleFullError,
        quality: resolvedQuality,
        sizes: resolvedSizes,
        unoptimized: resolvedUnoptimized,
        priority,
        loading,
        fetchPriority
      })}
    </>
  );
}

export function PhotoImage({
  photo,
  alt,
  variant = "thumb",
  objectFit,
  quality,
  sizes,
  unoptimized,
  className,
  fill,
  onLoad,
  priority,
  loading,
  fetchPriority,
  ...props
}: PhotoImageProps) {
  const resolvedVariant = resolveVariant(variant);
  const isMobile = useMobileViewport();
  const usesAdaptivePreviewSizes = resolvedVariant === "preview" && !sizes;
  const adaptivePreviewSizes = useAdaptivePreviewSizes(usesAdaptivePreviewSizes);
  const resolvedObjectFit = objectFit ?? (resolvedVariant === "full" ? "contain" : "cover");
  const thumbnailSrc = getPhotoThumbnailUrl(photo);
  const previewSrc = getPhotoPreviewUrl(photo);
  const primarySrc = resolvedVariant === "preview" ? previewSrc : thumbnailSrc;
  const fallbackSrc = getPhotoFullUrl(photo);
  const canFallback = Boolean(fallbackSrc && fallbackSrc !== primarySrc);
  const [activeSrc, setActiveSrc] = useState(primarySrc);
  const [usingFallback, setUsingFallback] = useState(false);

  useEffect(() => {
    setActiveSrc(primarySrc);
    setUsingFallback(false);
  }, [primarySrc, photo.preview_url, photo.url]);

  if (resolvedVariant === "full") {
    return (
      <PhotoFullImage
        photo={photo}
        alt={alt}
        variant={variant}
        objectFit={resolvedObjectFit}
        quality={quality}
        sizes={sizes}
        unoptimized={unoptimized}
        className={className}
        fill={fill}
        onLoad={onLoad}
        priority={priority}
        loading={loading}
        fetchPriority={fetchPriority}
        {...props}
      />
    );
  }

  if (!primarySrc) {
    return <div className="absolute inset-0 bg-surface-card" aria-hidden />;
  }

  const resolvedQuality = resolveImageQuality(
    quality,
    resolvedVariant === "preview" ? PHOTO_PREVIEW_QUALITY : PHOTO_THUMB_QUALITY
  );
  const resolvedUnoptimized = usingFallback ? true : (unoptimized ?? false);
  const resolvedSizes =
    sizes ??
    (resolvedVariant === "preview"
      ? adaptivePreviewSizes
      : isMobile
        ? PHOTO_THUMB_SIZES_MOBILE
        : PHOTO_THUMB_SIZES);
  const resolvedClassName = fill
    ? [
        "absolute inset-0 h-full w-full max-w-none object-center",
        resolvedObjectFit === "contain" ? "object-contain" : "object-cover",
        className
      ]
        .filter(Boolean)
        .join(" ")
    : className;

  return (
    <Image
      src={activeSrc}
      alt={alt}
      quality={resolvedQuality}
      sizes={resolvedSizes}
      unoptimized={resolvedUnoptimized}
      fill={fill}
      priority={priority}
      loading={loading}
      fetchPriority={fetchPriority ?? (priority ? undefined : "low")}
      decoding="async"
      className={resolvedClassName}
      style={fill ? { objectFit: resolvedObjectFit } : undefined}
      onLoad={onLoad}
      onError={() => {
        if (canFallback && !usingFallback && fallbackSrc) {
          setUsingFallback(true);
          setActiveSrc(fallbackSrc);
        }
      }}
      {...props}
    />
  );
}
