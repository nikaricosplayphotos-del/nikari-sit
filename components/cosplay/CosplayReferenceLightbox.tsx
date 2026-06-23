"use client";

import { useCallback, useEffect } from "react";
import { createPortal } from "react-dom";
import { CosplayMediaPreview, isLikelyVideoUrl } from "./CosplayImageUpload";

export type CosplayReferenceLightboxItem = {
  id: string;
  src: string;
  title: string;
  typeLabel: string;
  comment?: string | null;
};

type CosplayReferenceLightboxProps = {
  items: CosplayReferenceLightboxItem[];
  index: number;
  onClose: () => void;
  onIndexChange: (index: number) => void;
};

export function CosplayReferenceLightbox({ items, index, onClose, onIndexChange }: CosplayReferenceLightboxProps) {
  const item = items[index];
  const hasPrevious = index > 0;
  const hasNext = index < items.length - 1;

  const goPrevious = useCallback(() => {
    if (hasPrevious) {
      onIndexChange(index - 1);
    }
  }, [hasPrevious, index, onIndexChange]);

  const goNext = useCallback(() => {
    if (hasNext) {
      onIndexChange(index + 1);
    }
  }, [hasNext, index, onIndexChange]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
      if (event.key === "ArrowLeft") {
        goPrevious();
      }
      if (event.key === "ArrowRight") {
        goNext();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [goNext, goPrevious, onClose]);

  if (!item || typeof document === "undefined") {
    return null;
  }

  const isVideo = isLikelyVideoUrl(item.src);

  return createPortal(
    <div
      className="fixed inset-0 z-[220] flex flex-col items-center justify-center bg-black/92 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Visualizar referência: ${item.title}`}
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute right-4 top-4 rounded-full border border-foreground/15 bg-black/50 px-3 py-1.5 text-sm text-foreground/80 transition hover:border-[#ffb7d5]/45 hover:text-foreground"
      >
        Fechar
      </button>

      {hasPrevious ? (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            goPrevious();
          }}
          aria-label="Referência anterior"
          className="absolute left-3 top-1/2 hidden -translate-y-1/2 rounded-full border border-foreground/15 bg-black/50 px-3 py-2 text-lg text-foreground/80 transition hover:border-[#ffb7d5]/45 hover:text-foreground sm:block"
        >
          ‹
        </button>
      ) : null}

      {hasNext ? (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            goNext();
          }}
          aria-label="Próxima referência"
          className="absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-full border border-foreground/15 bg-black/50 px-3 py-2 text-lg text-foreground/80 transition hover:border-[#ffb7d5]/45 hover:text-foreground sm:block"
        >
          ›
        </button>
      ) : null}

      <div
        className="flex max-h-[calc(100vh-7rem)] w-full max-w-6xl flex-col items-center"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex max-h-[calc(100vh-9rem)] w-full items-center justify-center">
          <CosplayMediaPreview
            src={item.src}
            alt={item.title}
            className="max-h-[calc(100vh-9rem)] w-auto max-w-full object-contain"
            controls={isVideo}
          />
        </div>
        <div className="mt-4 max-w-xl text-center">
          <p className="text-base font-semibold text-foreground">{item.title}</p>
          <p className="mt-1 text-xs text-foreground/45">{item.typeLabel}</p>
          {item.comment ? <p className="mt-2 text-sm text-foreground/55">{item.comment}</p> : null}
          {items.length > 1 ? (
            <p className="mt-2 text-xs text-foreground/35">
              {index + 1} de {items.length}
            </p>
          ) : null}
        </div>
      </div>
    </div>,
    document.body
  );
}
