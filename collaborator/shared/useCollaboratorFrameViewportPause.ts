"use client";

import { useLayoutEffect, useRef, useState, type RefObject } from "react";

/** Pausa animação RGB da moldura Colaborador fora da viewport. */
export function useCollaboratorFrameViewportPause<T extends Element>(): {
  ref: RefObject<T | null>;
  isInView: boolean;
} {
  const ref = useRef<T | null>(null);
  const [isInView, setIsInView] = useState(false);

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) {
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { root: null, threshold: 0.08, rootMargin: "48px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return { ref, isInView };
}

/** viewBox 100×150 — faixa/chifre simétricos; gap largo na base pro nome do evento. */
const Colaborador_FRAME_HORN = 3.5;
const Colaborador_FRAME_BOTTOM_HORN = 150 - Colaborador_FRAME_HORN;

type CollaboratorFrameGaps = {
  top: readonly [number, number];
  bottom: readonly [number, number];
};

export const Colaborador_FRAME_TOP_GAP: readonly [number, number] = [39, 61];

export function computeFooterShelfGap(
  textWidthPx: number,
  containerWidthPx: number,
  paddingPx: number
): [number, number] {
  if (containerWidthPx <= 0 || textWidthPx <= 0) {
    return [...Colaborador_FRAME_TOP_GAP];
  }

  const gapWidthViewBox = ((textWidthPx + paddingPx * 2) / containerWidthPx) * 100;
  const minSideSegment = 11;
  const maxGapWidth = 100 - 7 - minSideSegment * 2;
  const minGapWidth = 14;
  const clampedGap = Math.min(maxGapWidth, Math.max(minGapWidth, gapWidthViewBox));
  const half = clampedGap / 2;

  return [Math.round((50 - half) * 10) / 10, Math.round((50 + half) * 10) / 10];
}

export function buildCollaboratorInsetFramePath(shelfY: number, gaps: CollaboratorFrameGaps) {
  const bottomShelfY = 150 - shelfY;
  const hornMidY = shelfY - 2.5;
  const bottomHornMidY = bottomShelfY + 2.5;
  const [topGapStart, topGapEnd] = gaps.top;
  const [bottomGapStart, bottomGapEnd] = gaps.bottom;

  return `M 3.5 ${bottomShelfY} L 3.5 ${shelfY} L ${topGapStart} ${shelfY} M ${topGapEnd} ${shelfY} L 96.5 ${shelfY} L 96.5 ${bottomShelfY} L ${bottomGapEnd} ${bottomShelfY} M ${bottomGapStart} ${bottomShelfY} L 3.5 ${bottomShelfY} M 3.5 ${shelfY} C 3.5 ${hornMidY} 4.2 ${Colaborador_FRAME_HORN} 8 ${Colaborador_FRAME_HORN} M 92 ${Colaborador_FRAME_HORN} C 94.8 ${Colaborador_FRAME_HORN} 96.5 ${hornMidY} 96.5 ${shelfY} M 3.5 ${bottomShelfY} C 3.5 ${bottomHornMidY} 4.2 ${Colaborador_FRAME_BOTTOM_HORN} 8 ${Colaborador_FRAME_BOTTOM_HORN} M 92 ${Colaborador_FRAME_BOTTOM_HORN} C 94.8 ${Colaborador_FRAME_BOTTOM_HORN} 96.5 ${bottomHornMidY} 96.5 ${bottomShelfY}`;
}

export const Colaborador_INSET_FRAME_PATH = buildCollaboratorInsetFramePath(7, {
  top: Colaborador_FRAME_TOP_GAP,
  bottom: Colaborador_FRAME_TOP_GAP
});

export const Colaborador_INSET_FRAME_PATH_SM = buildCollaboratorInsetFramePath(8, {
  top: Colaborador_FRAME_TOP_GAP,
  bottom: Colaborador_FRAME_TOP_GAP
});
