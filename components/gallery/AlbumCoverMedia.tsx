"use client";

import { useState } from "react";
import Image from "next/image";
import { ALBUM_COVER_PLACEHOLDER_LABEL, resolveAlbumCoverUrl } from "@/lib/events/albumCover";
import { ALBUM_COVER_QUALITY, ALBUM_COVER_SIZES } from "@/lib/photos/constants";

type AlbumCoverMediaProps = {
  coverImage: string | null | undefined;
  alt: string;
  priority?: boolean;
  imageClassName?: string;
  placeholderClassName?: string;
  quality?: number;
  sizes?: string;
};

export function AlbumCoverMedia({
  coverImage,
  alt,
  priority = false,
  imageClassName = "object-cover",
  placeholderClassName = "bg-[radial-gradient(circle,var(--accent-tint-20),transparent_65%)] text-xs font-black uppercase tracking-[0.22em] text-foreground/45",
  quality = ALBUM_COVER_QUALITY,
  sizes = ALBUM_COVER_SIZES
}: AlbumCoverMediaProps) {
  const [hasError, setHasError] = useState(false);
  const coverUrl = resolveAlbumCoverUrl(coverImage);

  if (!coverUrl || hasError) {
    return (
      <>
        <div className={`absolute inset-0 ${placeholderClassName}`} aria-hidden />
        <span className="absolute left-1/2 top-1.5 z-10 -translate-x-1/2 rounded-full border border-foreground/15 bg-black/70 px-1.5 py-px text-[7px] font-bold uppercase tracking-[0.08em] text-foreground/55 backdrop-blur-sm sm:top-2 sm:px-2 sm:py-0.5 sm:text-[8px] lg:text-[9px]">
          {ALBUM_COVER_PLACEHOLDER_LABEL}
        </span>
      </>
    );
  }

  return (
    <Image
      src={coverUrl}
      alt={alt}
      fill
      quality={quality}
      priority={priority}
      loading={priority ? undefined : "lazy"}
      sizes={sizes}
      className={imageClassName}
      onError={() => setHasError(true)}
    />
  );
}
