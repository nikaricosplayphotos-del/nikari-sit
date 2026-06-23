"use client";

import type { CSSProperties } from "react";
import { FALLING_PETALS, type FallingPetalSpec } from "@/collaborator/cosplayers/sayuri_lly/fallingPetals";
import { SakuraPetalMarkSvg } from "@/collaborator/cosplayers/sayuri_lly/SpiritFloraSvg";
import { FloralFrameCornerSvg } from "@/collaborator/cosplayers/sayuri_lly/SpiritFloraSvg";
import "./spirit-blossom-falling-petals.css";
import "./spirit-blossom-frame.css";

function FallingPetal({ petal }: { petal: FallingPetalSpec }) {
  const isCorner = petal.origin !== "random-top";
  const petalStyle = {
    "--petal-left": petal.left,
    "--petal-start-top": petal.startTop,
    "--petal-rot-start": `${petal.rotStart}deg`,
    "--petal-rot-end": `${petal.rotEnd}deg`,
    "--petal-width": `${petal.width}px`,
    "--petal-height": `${petal.height}px`,
    "--petal-opacity": petal.opacity,
    "--petal-color": petal.color,
    "--petal-z": petal.zIndex,
    "--petal-duration": `${petal.duration}s`,
    "--petal-delay": `${petal.delay}s`,
    "--petal-drift": petal.drift,
    "--petal-blur": `${petal.blur}px`
  } as CSSProperties;

  return (
    <span className="sb-frame__falling-petal-track" style={petalStyle}>
      <span className="sb-frame__falling-petal-mover">
        <span
          className={[
            "sb-frame__falling-petal",
            isCorner ? "sb-frame__falling-petal--from-corner" : "",
            petal.blur > 0 ? "sb-frame__falling-petal--soft" : ""
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <SakuraPetalMarkSvg className="sb-frame__falling-petal-svg" />
        </span>
      </span>
    </span>
  );
}

type SpiritBlossomFallingPetalsProps = {
  style?: CSSProperties;
  paused?: boolean;
};

export function SpiritBlossomFallingPetals({ style, paused = false }: SpiritBlossomFallingPetalsProps) {
  return (
    <div
      className={`sb-frame__falling-petals ${paused ? "sb-frame__falling-petals--paused" : ""}`}
      style={style}
      aria-hidden
    >
      {FALLING_PETALS.map((petal) => (
        <FallingPetal key={petal.id} petal={petal} />
      ))}
    </div>
  );
}
