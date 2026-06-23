"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { visiblePhotoTags } from "@/lib/photos/fileNameTag";
import { getPhotoFullUrl, getPhotoViewerUrl } from "@/lib/photos/urls";
import { formatVisibleTag } from "@/lib/photos/tags";
import { normalizeCosplayerInput } from "@/lib/photos/cosplayer";
import type { Photo } from "@/lib/types";

type VitrinePhotoPreviewModalProps = {
  photo: Photo;
  onClose: () => void;
};

export function VitrinePhotoPreviewModal({ photo, onClose }: VitrinePhotoPreviewModalProps) {
  const cosplayer = normalizeCosplayerInput(photo.cosplayer) || "Sem cosplayer";
  const tags = visiblePhotoTags(photo.tags);
  const imageSrc = getPhotoFullUrl(photo) ?? getPhotoViewerUrl(photo, true);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  if (typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[220] flex flex-col items-center justify-center bg-black/92 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Visualizar foto de ${cosplayer}`}
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute right-4 top-4 rounded-full border border-white/15 bg-black/50 px-3 py-1.5 text-sm text-white/80 hover:border-[#ff6600]/45"
      >
        Fechar
      </button>

      <div className="flex max-h-[calc(100vh-7rem)] w-full max-w-6xl flex-col items-center" onClick={(event) => event.stopPropagation()}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageSrc} alt={cosplayer} className="max-h-[calc(100vh-9rem)] w-auto max-w-full object-contain" />
        <div className="mt-4 text-center">
          <p className="text-base font-semibold text-white">{cosplayer}</p>
          {tags.length ? (
            <p className="mt-2 text-sm text-white/55">{tags.map((tag) => formatVisibleTag(tag)).join(" · ")}</p>
          ) : null}
        </div>
      </div>
    </div>,
    document.body
  );
}
