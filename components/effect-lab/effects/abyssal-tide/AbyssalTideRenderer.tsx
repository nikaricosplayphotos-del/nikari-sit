"use client";

import type { CSSProperties } from "react";
import type { EffectLabLayer } from "@/lib/effect-lab/types";
import { FrameLayer } from "../shared/FrameLayer";
import { FramePhoto } from "../shared/FramePhoto";
import { findLayer, layerStyle } from "../shared/layerUtils";
import { AbyssalTideOceanFx } from "./AbyssalTideOceanFx";
import { AbyssalTidePlankton } from "./AbyssalTidePlankton";
import { AbyssFrameAccentSvg, AbyssFrameCornerSvg } from "./AbyssOceanSvg";
import "./abyssal-tide.css";

type AbyssalTideRendererProps = {
  layers: EffectLabLayer[];
  photoSrc?: string | null;
  simulateHover?: boolean;
};

export function AbyssalTideRenderer({
  layers,
  photoSrc,
  simulateHover = true
}: AbyssalTideRendererProps) {
  const depth = findLayer(layers, "depth");
  const plankton = findLayer(layers, "plankton");
  const ornaments = findLayer(layers, "ornaments");

  const planktonStyle: CSSProperties | undefined = layerStyle(plankton, 0.9);

  return (
    <div className={`at-frame ${simulateHover ? "at-frame--active" : "at-frame--paused"}`}>
      <FramePhoto photoSrc={photoSrc} />

      <FrameLayer layer={depth} className="at-frame__layer at-frame__depth" fallbackOpacity={1} />

      <div className="at-frame__layer at-frame__caustics-wrap" aria-hidden>
        <AbyssalTideOceanFx prefix="at-frame" instanceId="frame" />
      </div>

      {planktonStyle ? (
        <AbyssalTidePlankton style={planktonStyle} paused={!simulateHover} />
      ) : null}

      <FrameLayer layer={ornaments} className="at-frame__layer at-frame__ornaments" fallbackOpacity={0.85}>
        <span className="at-frame__coral-corner at-frame__coral-corner--tl">
          <AbyssFrameCornerSvg className="at-frame__coral-corner-svg" />
        </span>
        <span className="at-frame__coral-corner at-frame__coral-corner--tr">
          <AbyssFrameCornerSvg className="at-frame__coral-corner-svg" />
        </span>
        <span className="at-frame__coral-corner at-frame__coral-corner--bl">
          <AbyssFrameCornerSvg className="at-frame__coral-corner-svg" />
        </span>
        <span className="at-frame__coral-corner at-frame__coral-corner--br">
          <AbyssFrameCornerSvg className="at-frame__coral-corner-svg" />
        </span>
        <span className="at-frame__coral-accent at-frame__coral-accent--top">
          <AbyssFrameAccentSvg className="at-frame__coral-accent-svg" />
        </span>
        <span className="at-frame__coral-accent at-frame__coral-accent--bottom">
          <AbyssFrameAccentSvg className="at-frame__coral-accent-svg" />
        </span>
      </FrameLayer>
    </div>
  );
}
