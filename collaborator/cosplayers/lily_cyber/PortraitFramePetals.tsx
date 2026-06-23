"use client";

import type { CSSProperties } from "react";
import { LilyPetalMarkSvg } from "./CelestialFloraSvg";

const VERTICAL_PETALS = [
  { id: 1, left: "10%", delay: "0.5s", duration: "11s", width: 10, height: 16, opacity: 0.32 },
  { id: 2, left: "28%", delay: "3.1s", duration: "12.5s", width: 9, height: 14, opacity: 0.26 },
  { id: 3, left: "52%", delay: "5.6s", duration: "13s", width: 11, height: 17, opacity: 0.3 },
  { id: 4, left: "72%", delay: "2.2s", duration: "11.5s", width: 10, height: 15, opacity: 0.28 },
  { id: 5, left: "88%", delay: "7.8s", duration: "14s", width: 9, height: 14, opacity: 0.24 }
] as const;

const PASSING_PETALS = [
  { id: 101, top: "38%", delay: "1.2s", duration: "16s", width: 8, height: 13, opacity: 0.22 },
  { id: 102, top: "62%", delay: "6.4s", duration: "18s", width: 9, height: 14, opacity: 0.2 },
  { id: 103, top: "48%", delay: "10.8s", duration: "17s", width: 7, height: 12, opacity: 0.18 }
] as const;

/** Pétalas de lírio suaves — queda vertical e passagem lateral na moldura retrato. */
export function PortraitFramePetals() {
  return (
    <div className="clpf__petals" aria-hidden>
      {VERTICAL_PETALS.map((petal) => (
        <span
          key={petal.id}
          className="clpf__petal-track"
          style={
            {
              "--clpf-petal-left": petal.left,
              "--clpf-petal-delay": petal.delay,
              "--clpf-petal-duration": petal.duration,
              "--clpf-petal-width": `${petal.width}px`,
              "--clpf-petal-height": `${petal.height}px`,
              "--clpf-petal-opacity": petal.opacity
            } as CSSProperties
          }
        >
          <span className="clpf__petal-mover">
            <span className="clpf__petal">
              <LilyPetalMarkSvg className="clpf__petal-svg" />
            </span>
          </span>
        </span>
      ))}

      {PASSING_PETALS.map((petal) => (
        <span
          key={petal.id}
          className="clpf__petal-pass-track"
          style={
            {
              "--clpf-petal-top": petal.top,
              "--clpf-petal-delay": petal.delay,
              "--clpf-petal-duration": petal.duration,
              "--clpf-petal-width": `${petal.width}px`,
              "--clpf-petal-height": `${petal.height}px`,
              "--clpf-petal-opacity": petal.opacity
            } as CSSProperties
          }
        >
          <span className="clpf__petal-mover clpf__petal-mover--pass">
            <span className="clpf__petal">
              <LilyPetalMarkSvg className="clpf__petal-svg" />
            </span>
          </span>
        </span>
      ))}
    </div>
  );
}
