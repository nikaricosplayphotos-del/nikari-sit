"use client";

import type { CSSProperties } from "react";
import type { EffectLabLayer } from "@/lib/effect-lab/types";
import { FloralFrameCornerSvg } from "@/collaborator/cosplayers/sayuri_lly/SpiritFloraSvg";
import { FrameLayer } from "../shared/FrameLayer";
import { FramePhoto } from "../shared/FramePhoto";
import { findLayer, layerStyle } from "../shared/layerUtils";
import { SpiritBlossomFallingPetals } from "./SpiritBlossomFallingPetals";
import "./spirit-blossom-frame.css";

type SpiritBlossomFrameRendererProps = {
  layers: EffectLabLayer[];
  photoSrc?: string | null;
  simulateHover?: boolean;
};

export function SpiritBlossomFrameRenderer({
  layers,
  photoSrc,
  simulateHover = true
}: SpiritBlossomFrameRendererProps) {
  const glow = findLayer(layers, "glow");
  const mist = findLayer(layers, "mist");
  const petals = findLayer(layers, "petals");
  const ornaments = findLayer(layers, "ornaments");

  const petalsStyle: CSSProperties | undefined = layerStyle(petals, 0.9);

  return (
    <div className={`sb-frame ${simulateHover ? "sb-frame--active" : "sb-frame--paused"}`}>
      <FramePhoto photoSrc={photoSrc} />

      <FrameLayer layer={glow} className="sb-frame__layer sb-frame__glow" fallbackOpacity={0.7} />
      <FrameLayer layer={mist} className="sb-frame__layer sb-frame__mist" fallbackOpacity={0.45} />

      {petalsStyle ? (
        <SpiritBlossomFallingPetals style={petalsStyle} paused={!simulateHover} />
      ) : null}

      <FrameLayer layer={ornaments} className="sb-frame__layer sb-frame__floral-frame" fallbackOpacity={0.85}>
        <span className="sb-frame__floral-corner sb-frame__floral-corner--tl">
          <FloralFrameCornerSvg className="sb-frame__floral-corner-svg" />
        </span>
        <span className="sb-frame__floral-corner sb-frame__floral-corner--tr">
          <FloralFrameCornerSvg className="sb-frame__floral-corner-svg" />
        </span>
        <span className="sb-frame__floral-corner sb-frame__floral-corner--bl">
          <FloralFrameCornerSvg className="sb-frame__floral-corner-svg" />
        </span>
        <span className="sb-frame__floral-corner sb-frame__floral-corner--br">
          <FloralFrameCornerSvg className="sb-frame__floral-corner-svg" />
        </span>
      </FrameLayer>
    </div>
  );
}
