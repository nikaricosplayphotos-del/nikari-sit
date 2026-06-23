"use client";

import { memo, useCallback, type MouseEvent, type PointerEvent } from "react";
import { motion } from "framer-motion";
import { PhotoImage } from "@/components/gallery/PhotoImage";
import { PhotoViewerFrame } from "@/components/gallery/PhotoViewerFrame";
import { useLightboxActions } from "@/contexts/LightboxContext";
import { useMobileViewport } from "@/hooks/useMobileViewport";
import {
  getLightboxViewerFrameClass,
  getLightboxViewerSlotClass,
  getLightboxViewerSlotStyle
} from "@/lib/photos/viewerLayout";
import type { Photo } from "@/lib/types";

const DRAG_CONSTRAINTS = { left: 0, right: 0, top: 0, bottom: 0 } as const;

type LightboxImageAreaProps = {
  photo: Photo;
  currentIndex: number;
  totalPhotos: number;
  isReady: boolean;
  onReady: () => void;
  onClose: () => void;
  onNext: () => void;
  onPrevious: () => void;
};

export const LightboxImageArea = memo(function LightboxImageArea({
  photo,
  currentIndex,
  totalPhotos,
  isReady,
  onReady,
  onClose,
  onNext,
  onPrevious
}: LightboxImageAreaProps) {
  const { setLightboxDragging } = useLightboxActions();
  const isMobile = useMobileViewport();
  const layoutOptions = { mobile: isMobile };

  const handleDragEnd = useCallback(
    (_: unknown, info: { offset: { x: number; y: number } }) => {
      setLightboxDragging(false);

      const { offset } = info;

      if (offset.y > 90 && Math.abs(offset.y) > Math.abs(offset.x)) {
        onClose();
        return;
      }

      if (offset.x < -70) {
        onNext();
        return;
      }

      if (offset.x > 70) {
        onPrevious();
      }
    },
    [onClose, onNext, onPrevious, setLightboxDragging]
  );

  const handleDragStart = useCallback(() => {
    setLightboxDragging(true);
  }, [setLightboxDragging]);

  const handleClose = useCallback(
    (event: MouseEvent<HTMLButtonElement> | PointerEvent<HTMLButtonElement>) => {
      event.preventDefault();
      event.stopPropagation();
      onClose();
    },
    [onClose]
  );

  return (
    <>
      <div className="relative z-40 shrink-0 lg:absolute lg:inset-x-0 lg:top-0 lg:z-30">
        <div className="flex justify-end px-3 pt-2 sm:px-4 lg:hidden">
          <button
            type="button"
            aria-label="Fechar visualizador"
            onClick={handleClose}
            className="flex h-11 w-11 touch-manipulation items-center justify-center rounded-full border border-foreground/10 bg-overlay-soft/80 text-lg text-foreground/70 shadow-[0_8px_24px_rgba(0,0,0,0.35)] transition hover:border-accent/35 hover:text-foreground"
          >
            ×
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 px-3 py-2 sm:px-4 sm:py-3 lg:px-6">
          <button
            type="button"
            onClick={onPrevious}
            className="rounded-full border border-foreground/10 bg-overlay-soft/45 px-3 py-2 text-[10px] font-black uppercase tracking-[0.14em] text-foreground/70 transition hover:border-accent/35 hover:text-accent-soft"
          >
            Anterior
          </button>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-foreground/40">
            {currentIndex + 1} / {totalPhotos}
          </p>
          <button
            type="button"
            onClick={onNext}
            className="rounded-full border border-foreground/10 bg-overlay-soft/45 px-3 py-2 text-[10px] font-black uppercase tracking-[0.14em] text-foreground/70 transition hover:border-accent/35 hover:text-accent-soft"
          >
            Próxima
          </button>

          <button
            type="button"
            aria-label="Fechar visualizador"
            onClick={handleClose}
            className="absolute right-6 top-3 z-50 hidden h-11 w-11 touch-manipulation items-center justify-center rounded-full border border-foreground/10 bg-overlay-soft/80 text-lg text-foreground/70 shadow-[0_8px_24px_rgba(0,0,0,0.35)] transition hover:border-accent/35 hover:text-foreground lg:flex"
          >
            ×
          </button>
        </div>
      </div>

      <button
        type="button"
        aria-label="Fechar visualizador"
        onClick={onClose}
        className="absolute inset-x-0 bottom-[5.75rem] top-[5.75rem] z-10 cursor-default lg:bottom-0 lg:top-0 lg:pt-16 lg:pb-10"
      />

      <div className="pointer-events-none absolute inset-x-0 bottom-[5.75rem] top-[5.75rem] z-20 flex w-full items-center justify-center px-5 sm:px-3 lg:inset-x-0 lg:bottom-0 lg:top-0 lg:px-8 lg:pt-16 lg:pb-10">
        <motion.div
          key={photo.id}
          drag
          dragConstraints={DRAG_CONSTRAINTS}
          dragMomentum={false}
          dragElastic={0.12}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          className="pointer-events-auto max-w-full"
        >
          <PhotoViewerFrame
            animateKey={photo.id}
            className={getLightboxViewerFrameClass(photo, layoutOptions)}
            contentWidth="fit"
            compact={isMobile}
          >
            <div
              className={getLightboxViewerSlotClass(photo, layoutOptions)}
              style={getLightboxViewerSlotStyle(photo, layoutOptions)}
            >
              {!isReady ? <div className="absolute inset-0 z-10 animate-pulse bg-foreground/[0.05]" aria-hidden /> : null}
              <PhotoImage
                photo={photo}
                alt={photo.title}
                fill
                priority
                variant="viewer"
                sizes="100vw"
                onLoad={onReady}
              />
            </div>
          </PhotoViewerFrame>
        </motion.div>
      </div>
    </>
  );
});
