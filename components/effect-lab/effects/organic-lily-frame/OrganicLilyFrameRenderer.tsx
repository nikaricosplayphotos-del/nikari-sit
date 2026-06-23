"use client";

import type { EffectLabLayer } from "@/lib/effect-lab/types";
import { PortraitFrameLilyField } from "@/collaborator/cosplayers/lily_cyber/PortraitFrameLilyField";
import { PortraitFramePetals } from "@/collaborator/cosplayers/lily_cyber/PortraitFramePetals";
import { PortraitFrameSideSpray } from "@/collaborator/cosplayers/lily_cyber/PortraitFrameSideSpray";
import {
  LilyFrameCornerAccentSvg,
  LilyFrameCornerBottomSvg
} from "@/collaborator/cosplayers/lily_cyber/CelestialFloraSvg";
import {
  CELESTIAL_LILY_ANIMATIONS_PAUSED_CLASS,
  CelestialLilyAnimationProvider
} from "@/collaborator/cosplayers/lily_cyber/celestialLilyAnimationPause";
import "@/collaborator/cosplayers/lily_cyber/celestial-lily-animation-pause.css";
import "@/collaborator/cosplayers/lily_cyber/celestial-lily-portrait-frame.css";
import { FrameLayer } from "../shared/FrameLayer";
import { findLayer, isLayerEnabled, layerStyle } from "../shared/layerUtils";
import "./organic-lily-frame.css";

type OrganicLilyFrameRendererProps = {
  layers: EffectLabLayer[];
  photoSrc?: string | null;
  simulateHover?: boolean;
};

function firstLayerStyle(...candidates: (EffectLabLayer | undefined)[]) {
  for (const layer of candidates) {
    const style = layerStyle(layer, 1);
    if (style) {
      return style;
    }
  }

  return undefined;
}

export function OrganicLilyFrameRenderer({
  layers,
  photoSrc,
  simulateHover = true
}: OrganicLilyFrameRendererProps) {
  const glow = findLayer(layers, "glow");
  const mist = findLayer(layers, "mist");
  const frame = findLayer(layers, "frame");
  const ornaments = findLayer(layers, "ornaments");
  const stemsBack = findLayer(layers, "stems-back");
  const flowersBl = findLayer(layers, "flowers-bl");
  const flowersBr = findLayer(layers, "flowers-br");
  const flowersTl = findLayer(layers, "flowers-tl");
  const leaves = findLayer(layers, "leaves");

  const showBackLilies = isLayerEnabled(stemsBack) || isLayerEnabled(leaves);
  const showMidLilies = isLayerEnabled(flowersBl) || isLayerEnabled(flowersBr);
  const showFrontLilies =
    isLayerEnabled(flowersTl) || isLayerEnabled(flowersBl) || isLayerEnabled(flowersBr);

  const clpfClassName = [
    "clpf",
    "ol-frame__clpf",
    simulateHover ? "" : CELESTIAL_LILY_ANIMATIONS_PAUSED_CLASS
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={`ol-frame ${simulateHover ? "ol-frame--active" : "ol-frame--motion-off"}`}>
      <FrameLayer layer={glow} className="ol-frame__ambient-glow" fallbackOpacity={1} />

      <CelestialLilyAnimationProvider isPaused={!simulateHover} hasEnteredView={simulateHover}>
        <div className={clpfClassName}>
          <div className="clpf__photo">
            {photoSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photoSrc} alt="" className="ol-frame__photo-img" />
            ) : (
              <div className="ol-frame__photo-mock" aria-hidden />
            )}
          </div>

          {isLayerEnabled(glow) || isLayerEnabled(frame) ? (
            <div
              className="clpf__vignette"
              style={firstLayerStyle(glow, frame)}
              aria-hidden
            />
          ) : null}

          {showBackLilies ? (
            <div
              className="clpf__layer clpf__layer--lilies-back"
              style={firstLayerStyle(stemsBack, leaves)}
              aria-hidden
            >
              <PortraitFrameSideSpray depth="back" />
              <PortraitFrameLilyField depth="back" />
            </div>
          ) : null}

          {showMidLilies ? (
            <div
              className="clpf__layer clpf__layer--lilies-mid"
              style={firstLayerStyle(flowersBl, flowersBr)}
              aria-hidden
            >
              <PortraitFrameSideSpray depth="mid" />
              <PortraitFrameLilyField depth="mid" />
            </div>
          ) : null}

          {showFrontLilies ? (
            <div
              className="clpf__layer clpf__layer--lilies-front"
              style={firstLayerStyle(flowersTl, flowersBl, flowersBr)}
              aria-hidden
            >
              <PortraitFrameSideSpray depth="front" />
              <PortraitFrameLilyField depth="front" />
            </div>
          ) : null}

          {showMidLilies || showFrontLilies ? <PortraitFramePetals /> : null}

          {isLayerEnabled(mist) || isLayerEnabled(frame) || isLayerEnabled(glow) ? (
            <div
              className="clpf__edge-atmosphere"
              style={firstLayerStyle(mist, frame, glow)}
              aria-hidden
            />
          ) : null}
        </div>
      </CelestialLilyAnimationProvider>

      <FrameLayer layer={ornaments} className="ol-frame__lily-frame" fallbackOpacity={0.85}>
        <span className="ol-frame__lily-corner ol-frame__lily-corner--tl">
          <LilyFrameCornerAccentSvg className="ol-frame__lily-corner-svg" />
        </span>
        <span className="ol-frame__lily-corner ol-frame__lily-corner--tr">
          <LilyFrameCornerAccentSvg className="ol-frame__lily-corner-svg" />
        </span>
        <span className="ol-frame__lily-corner ol-frame__lily-corner--bl">
          <LilyFrameCornerBottomSvg className="ol-frame__lily-corner-svg" />
        </span>
        <span className="ol-frame__lily-corner ol-frame__lily-corner--br">
          <LilyFrameCornerBottomSvg className="ol-frame__lily-corner-svg" />
        </span>
      </FrameLayer>
    </div>
  );
}
