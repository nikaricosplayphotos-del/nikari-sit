"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { useLightboxInteractive } from "@/contexts/LightboxContext";
import { PortraitFrameLilyField } from "./PortraitFrameLilyField";
import { PortraitFramePetals } from "./PortraitFramePetals";
import { PortraitFrameSideSpray } from "./PortraitFrameSideSpray";
import { PublishedThemeRoot } from "@/components/effect-lab/PublishedThemeRoot";
import {
  CELESTIAL_LILY_ANIMATIONS_PAUSED_CLASS,
  CelestialLilyAnimationProvider,
  useCelestialLilyViewportPause
} from "./celestialLilyAnimationPause";
import "./celestial-lily-animation-pause.css";
import "./celestial-lily-portrait-frame.css";

type CelestialLilyPortraitFrameProps = {
  children: ReactNode;
  className?: string;
  onLiliesLiveChange?: (live: boolean) => void;
};

/** Foto full-bleed + lírios vivos e sprays laterais nas bordas. */
export function CelestialLilyPortraitFrame({
  children,
  className = "",
  onLiliesLiveChange
}: CelestialLilyPortraitFrameProps) {
  const { ref, isPaused: viewportPaused, hasEnteredView } = useCelestialLilyViewportPause<HTMLDivElement>();
  const lightboxInteractive = useLightboxInteractive();
  const isPaused = viewportPaused || lightboxInteractive;
  const rootClassName = ["clpf", className, isPaused ? CELESTIAL_LILY_ANIMATIONS_PAUSED_CLASS : ""]
    .filter(Boolean)
    .join(" ");

  useEffect(() => {
    onLiliesLiveChange?.(hasEnteredView);
  }, [hasEnteredView, onLiliesLiveChange]);

  return (
    <PublishedThemeRoot themeId="celestial-lily">
    <CelestialLilyAnimationProvider isPaused={isPaused} hasEnteredView={hasEnteredView}>
      <div ref={ref} className={rootClassName}>
      <div className="clpf__photo">{children}</div>

      <div className="clpf__vignette" aria-hidden />

      {hasEnteredView ? (
        <>
          <div className="clpf__layer clpf__layer--lilies-back" aria-hidden>
            <PortraitFrameSideSpray depth="back" />
            <PortraitFrameLilyField depth="back" />
          </div>

          <div className="clpf__layer clpf__layer--lilies-mid" aria-hidden>
            <PortraitFrameSideSpray depth="mid" />
            <PortraitFrameLilyField depth="mid" />
          </div>

          <div className="clpf__layer clpf__layer--lilies-front" aria-hidden>
            <PortraitFrameSideSpray depth="front" />
            <PortraitFrameLilyField depth="front" />
          </div>

          <PortraitFramePetals />
        </>
      ) : null}

      <div className="clpf__edge-atmosphere" aria-hidden />
      </div>
    </CelestialLilyAnimationProvider>
    </PublishedThemeRoot>
  );
}
