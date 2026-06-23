"use client";

import { memo, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { PhotoInfoPanel } from "@/components/gallery/PhotoInfoPanel";
import { cosplayerDisplayLabel, normalizeCosplayerInput } from "@/lib/photos/cosplayer";
import type { Photo } from "@/lib/types";

type LightboxMobileSheetProps = {
  photo: Photo;
  expanded: boolean;
  onToggle: () => void;
  onClose?: (options?: { skipHistoryBack?: boolean }) => void;
};

export const LightboxMobileSheet = memo(function LightboxMobileSheet({
  photo,
  expanded,
  onToggle,
  onClose
}: LightboxMobileSheetProps) {
  const eventLabel = photo.events?.name ?? "Vitrine";
  const cosplayer = normalizeCosplayerInput(photo.cosplayer);
  const [keepContentMounted, setKeepContentMounted] = useState(false);

  useEffect(() => {
    setKeepContentMounted(false);
  }, [photo.id]);

  useEffect(() => {
    if (expanded) {
      setKeepContentMounted(true);
    }
  }, [expanded]);

  const showPanel = expanded || keepContentMounted;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, ease: "easeOut", delay: 0.08 }}
      className="absolute inset-x-0 bottom-0 z-20 [contain:layout_style] rounded-t-[1.5rem] border-t border-accent/25 bg-surface-panel/98 shadow-[0_-16px_48px_rgba(0,0,0,0.65)] lg:hidden"
    >
      <div className="px-4 pb-4 pt-2">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-foreground/20" />

        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          className="flex w-full items-center justify-center gap-2.5 rounded-full border-2 border-accent/50 bg-gradient-to-r from-accent to-accent-mid px-5 py-3.5 text-xs font-black uppercase tracking-[0.16em] text-accent-ink shadow-accent-lg transition hover:brightness-110 active:scale-[0.98]"
        >
          <span aria-hidden className="text-sm">
            {expanded ? "▼" : "▲"}
          </span>
          {expanded ? "Recolher informações" : "Ver informações da foto"}
        </button>

        {!expanded ? (
          <p className="mt-2.5 truncate text-center text-[11px] font-bold uppercase tracking-[0.1em] text-foreground/55">
            {eventLabel}
            {cosplayer ? ` · ${cosplayerDisplayLabel(cosplayer)}` : ""}
          </p>
        ) : null}

        <div
          className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${
            expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          }`}
        >
          <div className="min-h-0 overflow-hidden">
            <div
              className="nikari-hide-scrollbar mt-3 max-h-[min(50dvh,19rem)] overflow-y-auto"
              aria-hidden={!expanded}
            >
              {showPanel ? <PhotoInfoPanel photo={photo} onClose={onClose} layout="sheet" /> : null}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
});
