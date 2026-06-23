"use client";

import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { LilyBudSvg, LilyOpenSvg, LilySemiOpenSvg } from "./CelestialFloraSvg";
import { useCelestialLilyAnimationPause } from "./celestialLilyAnimationPause";
import {
  createLivingLily,
  getDepthMaxConcurrent,
  getLilyVariantSize,
  respawnDelayMs,
  type LilyDepth,
  type LilyVariant,
  type LivingLilyInstance
} from "./livingLilies";

function LilyVariantSvg({ variant }: { variant: LilyVariant }) {
  switch (variant) {
    case "open":
      return <LilyOpenSvg className="lc-collaborator-card__living-lily-svg" />;
    case "semi":
      return <LilySemiOpenSvg className="lc-collaborator-card__living-lily-svg" />;
    case "bud":
      return <LilyBudSvg className="lc-collaborator-card__living-lily-svg" />;
  }
}

function LivingLily({
  lily,
  onLifeCycleEnd
}: {
  lily: LivingLilyInstance;
  onLifeCycleEnd: (id: string) => void;
}) {
  const size = getLilyVariantSize(lily.variant);
  const style = {
    left: `${lily.leftPct}%`,
    bottom: `${lily.bottomPct}%`,
    "--lily-scale": lily.scale,
    "--lily-tilt": `${lily.tiltDeg}deg`,
    "--lily-duration": `${lily.durationSec}s`,
    "--lily-delay": `${lily.delaySec}s`,
    "--lily-peak-opacity": lily.peakOpacity,
    "--lily-exit-drift": `${lily.exitDriftPx}px`,
    "--lily-width": `${size.widthRem * lily.scale * lily.widthMul}rem`,
    "--lily-height": `${size.heightRem * lily.scale * lily.heightMul}rem`
  } as CSSProperties;

  return (
    <span
      className={`lc-collaborator-card__living-lily lc-collaborator-card__living-lily--${lily.depth} lc-collaborator-card__living-lily--${lily.variant}`}
      style={style}
    >
      <span
        className="lc-collaborator-card__living-lily-body"
        onAnimationEnd={(event) => {
          if (event.animationName === "lcLilyLifeCycle") {
            onLifeCycleEnd(lily.id);
          }
        }}
      >
        <LilyVariantSvg variant={lily.variant} />
      </span>
    </span>
  );
}

/** Campo de lírios com ciclo contínuo spawn → grow → peak → fade → respawn. */
export function LivingLilyField({ depth }: { depth: LilyDepth }) {
  const [lilies, setLilies] = useState<LivingLilyInstance[]>([]);
  const [reducedMotion, setReducedMotion] = useState(false);
  const { scheduleTimeout, hasEnteredView } = useCelestialLilyAnimationPause();

  const scheduleRespawn = useCallback(
    (targetDepth: LilyDepth) => {
      scheduleTimeout(() => {
        setLilies((prev) => [...prev, createLivingLily(targetDepth, { respawn: true })]);
      }, respawnDelayMs(targetDepth));
    },
    [scheduleTimeout]
  );

  const handleLifeCycleEnd = useCallback(
    (id: string) => {
      setLilies((prev) => prev.filter((lily) => lily.id !== id));
      if (!reducedMotion) {
        scheduleRespawn(depth);
      }
    },
    [depth, reducedMotion, scheduleRespawn]
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const applyPreference = () => setReducedMotion(media.matches);
    applyPreference();
    media.addEventListener("change", applyPreference);
    return () => media.removeEventListener("change", applyPreference);
  }, []);

  useEffect(() => {
    if (!hasEnteredView) {
      return;
    }

    const max = getDepthMaxConcurrent(depth);
    const initial = Array.from({ length: max }, (_, index) =>
      createLivingLily(depth, { initialDelaySec: 0.45 + index * randStagger(depth) + Math.random() * 0.35 })
    );
    setLilies(initial);
  }, [depth, hasEnteredView]);

  if (reducedMotion) {
    if (!hasEnteredView) {
      return null;
    }

    return (
      <div className={`lc-collaborator-card__living-field lc-collaborator-card__living-field--${depth}`} aria-hidden>
        {lilies.slice(0, Math.min(3, lilies.length)).map((lily) => (
          <span
            key={lily.id}
            className={`lc-collaborator-card__living-lily lc-collaborator-card__living-lily--${lily.depth} lc-collaborator-card__living-lily--${lily.variant} lc-collaborator-card__living-lily--static`}
            style={
              {
                left: `${lily.leftPct}%`,
                bottom: `${lily.bottomPct}%`,
                "--lily-scale": lily.scale,
                "--lily-tilt": `${lily.tiltDeg}deg`,
                "--lily-peak-opacity": lily.peakOpacity,
                "--lily-width": `${getLilyVariantSize(lily.variant).widthRem * lily.scale * lily.widthMul}rem`,
                "--lily-height": `${getLilyVariantSize(lily.variant).heightRem * lily.scale * lily.heightMul}rem`
              } as CSSProperties
            }
          >
            <span className="lc-collaborator-card__living-lily-body">
              <LilyVariantSvg variant={lily.variant} />
            </span>
          </span>
        ))}
      </div>
    );
  }

  return (
    <div className={`lc-collaborator-card__living-field lc-collaborator-card__living-field--${depth}`} aria-hidden>
      {lilies.map((lily) => (
        <LivingLily key={lily.id} lily={lily} onLifeCycleEnd={handleLifeCycleEnd} />
      ))}
    </div>
  );
}

function randStagger(depth: LilyDepth) {
  switch (depth) {
    case "back":
      return 1.4;
    case "mid":
      return 1.1;
    case "front":
      return 0.85;
  }
}
