"use client";

import { useState } from "react";
import { PhotoImage } from "@/components/gallery/PhotoImage";
import { PhotoViewerFrame } from "@/components/gallery/PhotoViewerFrame";
import {
  getPhotoPageViewerSlotStyle,
  PHOTO_PAGE_VIEWER_FRAME_CLASS,
  PHOTO_PAGE_VIEWER_SLOT_CLASS
} from "@/lib/photos/viewerLayout";
import type { Photo } from "@/lib/types";

type PhotoViewerMediaProps = {
  photo: Pick<Photo, "id" | "url" | "preview_url" | "title" | "width" | "height">;
};

export function PhotoViewerMedia({ photo }: PhotoViewerMediaProps) {
  const [isReady, setIsReady] = useState(false);

  return (
    <PhotoViewerFrame animateKey={photo.id} className={PHOTO_PAGE_VIEWER_FRAME_CLASS}>
      <div className={`${PHOTO_PAGE_VIEWER_SLOT_CLASS}`} style={getPhotoPageViewerSlotStyle(photo)}>
        {!isReady ? <div className="absolute inset-0 z-10 animate-pulse bg-foreground/[0.04]" aria-hidden /> : null}
        <PhotoImage
          photo={photo}
          alt={photo.title}
          fill
          priority
          variant="viewer"
          onLoad={() => setIsReady(true)}
        />
      </div>
    </PhotoViewerFrame>
  );
}
