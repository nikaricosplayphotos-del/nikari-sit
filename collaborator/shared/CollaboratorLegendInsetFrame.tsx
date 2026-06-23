"use client";

import { useLayoutEffect, useRef, useState } from "react";
import {
  buildCollaboratorInsetFramePath,
  computeFooterShelfGap,
  Colaborador_FRAME_TOP_GAP,
  Colaborador_INSET_FRAME_PATH,
  Colaborador_INSET_FRAME_PATH_SM
} from "./useCollaboratorFrameViewportPause";

/** Moldura Colaborador minimalista — SVG contínuo + V ⚜ P no topo entre chifres (vitrine). */

type CollaboratorLegendInsetFrameProps = {
  /** Nome do álbum — gap inferior calculado pela largura do texto. */
  footerLabel?: string;
  /** Tema atribuído — define a cor/brilho da moldura via [data-vitrine-theme]. */
  themeId?: string | null;
};

function FleurDeLisIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 14" className={className} aria-hidden fill="currentColor">
      <path d="M6 1.2c.4 1.1.9 1.8 1.6 2.4-.8-.1-1.5.1-2.1.6.6.2 1.2.7 1.5 1.3.3-.6.9-1.1 1.5-1.3-.6-.5-1.3-.7-2.1-.6.7-.6 1.2-1.3 1.6-2.4Z" />
      <path
        d="M6 5.2v7.2M3.2 8.2c1 .6 1.8.6 2.8 0M8.8 8.2c-1 .6-1.8.6-2.8 0"
        stroke="currentColor"
        strokeWidth="0.55"
        fill="none"
      />
    </svg>
  );
}

export function CollaboratorLegendInsetFrame({ footerLabel = "", themeId }: CollaboratorLegendInsetFrameProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const [framePaths, setFramePaths] = useState({
    mobile: Colaborador_INSET_FRAME_PATH,
    sm: Colaborador_INSET_FRAME_PATH_SM
  });

  useLayoutEffect(() => {
    const node = frameRef.current;
    const measure = measureRef.current;
    if (!node || !measure) {
      return;
    }

    const updatePaths = () => {
      const width = node.getBoundingClientRect().width;
      const textWidth = measure.getBoundingClientRect().width;
      const isSm = window.matchMedia("(min-width: 640px)").matches;
      const paddingPx = isSm ? 7 : 4;
      const bottomGap = computeFooterShelfGap(textWidth, width, paddingPx);
      const gaps = { top: Colaborador_FRAME_TOP_GAP, bottom: bottomGap };

      setFramePaths({
        mobile: buildCollaboratorInsetFramePath(7, gaps),
        sm: buildCollaboratorInsetFramePath(8, gaps)
      });
    };

    updatePaths();

    const observer = new ResizeObserver(updatePaths);
    observer.observe(node);

    const media = window.matchMedia("(min-width: 640px)");
    media.addEventListener("change", updatePaths);

    return () => {
      observer.disconnect();
      media.removeEventListener("change", updatePaths);
    };
  }, [footerLabel]);

  return (
    <div
      ref={frameRef}
      className="collaborator-botanical-frame"
      data-vitrine-theme={themeId ?? undefined}
      aria-label="Perfil lendário Colaborador"
    >
      <span
        ref={measureRef}
        className="collaborator-botanical-frame__footer-measure font-display text-[8px] font-black uppercase tracking-[0.1em] sm:text-[11px] sm:tracking-[0.12em]"
        aria-hidden
      >
        {footerLabel}
      </span>

      <svg
        className="collaborator-botanical-frame__border collaborator-botanical-frame__border--mobile"
        viewBox="0 0 100 150"
        preserveAspectRatio="none"
        aria-hidden
      >
        <path
          className="collaborator-botanical-frame__border-trace collaborator-botanical-frame__border-trace--shadow"
          d={framePaths["mobile"]}
          vectorEffect="non-scaling-stroke"
        />
        <path
          className="collaborator-botanical-frame__border-trace collaborator-botanical-frame__border-trace--line"
          d={framePaths["mobile"]}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <svg
        className="collaborator-botanical-frame__border collaborator-botanical-frame__border--sm"
        viewBox="0 0 100 150"
        preserveAspectRatio="none"
        aria-hidden
      >
        <path
          className="collaborator-botanical-frame__border-trace collaborator-botanical-frame__border-trace--shadow"
          d={framePaths.sm}
          vectorEffect="non-scaling-stroke"
        />
        <path
          className="collaborator-botanical-frame__border-trace collaborator-botanical-frame__border-trace--line"
          d={framePaths.sm}
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <div className="collaborator-botanical-frame__crest-scrim" aria-hidden />

      <div className="collaborator-botanical-frame__crest" aria-hidden>
        <FleurDeLisIcon className="collaborator-botanical-frame__crest-fleur" />
      </div>
    </div>
  );
}
