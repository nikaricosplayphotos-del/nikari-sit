"use client";

import dynamic from "next/dynamic";
import type { EffectLabLayer } from "@/lib/effect-lab/types";
import { FrameLayer } from "../shared/FrameLayer";
import { FramePhoto } from "../shared/FramePhoto";
import { findLayer } from "../shared/layerUtils";
import "@/collaborator/shared/collaborator-vitrine-inset-frame.css";
import "./collaborator-legend.css";

const CollaboratorLegendInsetFrame = dynamic(
  () => import("@/collaborator/shared/CollaboratorLegendInsetFrame").then((mod) => mod.CollaboratorLegendInsetFrame),
  { ssr: false }
);

type CollaboratorLegendRendererProps = {
  layers: EffectLabLayer[];
  photoSrc?: string | null;
  simulateHover?: boolean;
};

/** Standalone preset for the original collaborator inset border
 *  (continuous botanical trace + fleur-de-lis crest). */
export function CollaboratorLegendRenderer({
  layers,
  photoSrc,
  simulateHover = true
}: CollaboratorLegendRendererProps) {
  const frame = findLayer(layers, "frame");
  const glow = findLayer(layers, "glow");
  const rays = findLayer(layers, "rays");
  const particles = findLayer(layers, "particles");

  return (
    <div className={`cl-frame ${simulateHover ? "is-active" : "is-paused"}`}>
      <FramePhoto photoSrc={photoSrc} />

      <FrameLayer layer={glow} className="cl-layer cl-aura" fallbackOpacity={0.85} />

      <FrameLayer layer={rays} className="cl-layer cl-sheen-layer" fallbackOpacity={0.6}>
        <span className="cl-sheen" aria-hidden />
      </FrameLayer>

      <FrameLayer layer={frame} className="cl-frame__inset pointer-events-none" fallbackOpacity={0.95}>
        <CollaboratorLegendInsetFrame footerLabel="Colaborador" />

        <span className="cl-crest-halo" aria-hidden />

        {CORNERS.map((corner) => (
          <span key={corner} className={`cl-corner cl-corner--${corner}`} aria-hidden />
        ))}
      </FrameLayer>

      <FrameLayer layer={particles} className="cl-layer cl-motes" fallbackOpacity={0.75}>
        {Array.from({ length: 7 }).map((_, index) => (
          <span key={index} className="cl-mote" />
        ))}
      </FrameLayer>
    </div>
  );
}

const CORNERS = ["tl", "tr", "bl", "br"] as const;
