"use client";

import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { LilyBudSvg, LilyOpenSvg, LilySemiOpenSvg } from "./CelestialFloraSvg";
import { useCelestialLilyAnimationPause } from "./celestialLilyAnimationPause";
import type { LilyVariant } from "./livingLilies";
import {
  createFrameLily,
  frameLilyRespawnDelayMs,
  getFrameDepthMaxConcurrent,
  getFrameLilyVariantSize,
  type FrameLilyDepth,
  type FrameLilyInstance
} from "./portraitFrameLilies";

function FrameLilySvg({ variant }: { variant: LilyVariant }) {
  switch (variant) {
    case "open":
      return <LilyOpenSvg className="clpf__lily-svg" />;
    case "semi":
      return <LilySemiOpenSvg className="clpf__lily-svg" />;
    case "bud":
      return <LilyBudSvg className="clpf__lily-svg" />;
  }
}

function FrameLivingLily({
  lily,
  onLifeCycleEnd
}: {
  lily: FrameLilyInstance;
  onLifeCycleEnd: (id: string) => void;
}) {
  const size = getFrameLilyVariantSize(lily.variant);
  const style = {
    left: `${lily.leftPct}%`,
    bottom: `${lily.bottomPct}%`,
    "--clpf-lily-scale": lily.scale,
    "--clpf-lily-tilt": `${lily.tiltDeg}deg`,
    "--clpf-lily-duration": `${lily.durationSec}s`,
    "--clpf-lily-delay": `${lily.delaySec}s`,
    "--clpf-lily-peak-opacity": lily.peakOpacity,
    "--clpf-lily-exit-drift": `${lily.exitDriftPx}px`,
    "--clpf-lily-width": `${size.widthRem * lily.scale * lily.widthMul}rem`,
    "--clpf-lily-height": `${size.heightRem * lily.scale * lily.heightMul}rem`
  } as CSSProperties;

  return (
    <span
      className={`clpf__lily clpf__lily--${lily.depth} clpf__lily--${lily.variant}`}
      style={style}
    >
      <span
        className="clpf__lily-body"
        onAnimationEnd={(event) => {
          if (event.animationName === "clpfLilyLifeCycle") {
            onLifeCycleEnd(lily.id);
          }
        }}
      >
        <FrameLilySvg variant={lily.variant} />
      </span>
    </span>
  );
}

function randStagger(depth: FrameLilyDepth) {
  switch (depth) {
    case "back":
      return 1.6;
    case "mid":
      return 1.25;
    case "front":
      return 1;
  }
}

/** Campo vivo reduzido — só bordas da moldura retrato. */
export function PortraitFrameLilyField({ depth }: { depth: FrameLilyDepth }) {
  const [lilies, setLilies] = useState<FrameLilyInstance[]>([]);
  const [reducedMotion, setReducedMotion] = useState(false);
  const { scheduleTimeout, hasEnteredView } = useCelestialLilyAnimationPause();

  const scheduleRespawn = useCallback(
    (targetDepth: FrameLilyDepth) => {
      scheduleTimeout(() => {
        setLilies((prev) => [...prev, createFrameLily(targetDepth, { respawn: true })]);
      }, frameLilyRespawnDelayMs(targetDepth));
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

    const max = getFrameDepthMaxConcurrent(depth);
    const initial = Array.from({ length: max }, (_, index) =>
      createFrameLily(depth, {
        initialDelaySec: 0.5 + index * randStagger(depth) + Math.random() * 0.4
      })
    );
    setLilies(initial);
  }, [depth, hasEnteredView]);

  if (reducedMotion) {
    if (!hasEnteredView) {
      return null;
    }

    return (
      <>
        {lilies.slice(0, 1).map((lily) => (
          <span
            key={lily.id}
            className={`clpf__lily clpf__lily--${lily.depth} clpf__lily--static`}
            style={
              {
                left: `${lily.leftPct}%`,
                bottom: `${lily.bottomPct}%`,
                "--clpf-lily-scale": lily.scale,
                "--clpf-lily-tilt": `${lily.tiltDeg}deg`,
                "--clpf-lily-peak-opacity": lily.peakOpacity,
                "--clpf-lily-width": `${getFrameLilyVariantSize(lily.variant).widthRem * lily.scale * lily.widthMul}rem`,
                "--clpf-lily-height": `${getFrameLilyVariantSize(lily.variant).heightRem * lily.scale * lily.heightMul}rem`
              } as CSSProperties
            }
          >
            <span className="clpf__lily-body clpf__lily-body--static">
              <FrameLilySvg variant={lily.variant} />
            </span>
          </span>
        ))}
      </>
    );
  }

  return (
    <>
      {lilies.map((lily) => (
        <FrameLivingLily key={lily.id} lily={lily} onLifeCycleEnd={handleLifeCycleEnd} />
      ))}
    </>
  );
}
