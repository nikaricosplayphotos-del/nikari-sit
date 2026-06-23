"use client";

import type { CSSProperties } from "react";
import { PLANKTON, type PlanktonSpec } from "./abyssParticles";
import { BioluminescentParticleSvg } from "./AbyssOceanSvg";

function PlanktonMote({ mote }: { mote: PlanktonSpec }) {
  const style = {
    "--p-left": mote.left,
    "--p-size": `${mote.size}px`,
    "--p-color": mote.color,
    "--p-opacity": mote.opacity,
    "--p-duration": `${mote.duration}s`,
    "--p-delay": `${mote.delay}s`,
    "--p-drift": `${mote.drift}px`,
    "--p-blur": `${mote.blur}px`,
    zIndex: mote.z
  } as CSSProperties;

  return (
    <span className="at-frame__plankton-track" style={style}>
      <span className="at-frame__plankton-mover">
        <span className={`at-frame__plankton-mote ${mote.blur > 0 ? "at-frame__plankton-mote--soft" : ""}`}>
          <BioluminescentParticleSvg className="at-frame__plankton-svg" />
        </span>
      </span>
    </span>
  );
}

type AbyssalTidePlanktonProps = {
  style?: CSSProperties;
  paused?: boolean;
};

export function AbyssalTidePlankton({ style, paused = false }: AbyssalTidePlanktonProps) {
  return (
    <div
      className={`at-frame__plankton ${paused ? "at-frame__plankton--paused" : ""}`}
      style={style}
      aria-hidden
    >
      {PLANKTON.map((mote) => (
        <PlanktonMote key={mote.id} mote={mote} />
      ))}
    </div>
  );
}
