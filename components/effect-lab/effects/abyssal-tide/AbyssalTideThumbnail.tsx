import { AbyssFrameCornerSvg, BioluminescentParticleSvg, OceanCurrentSvg } from "./AbyssOceanSvg";
import "./abyssal-tide.css";

export function AbyssalTideThumbnail() {
  return (
    <div className="at-frame-thumb" aria-hidden>
      <span className="at-frame-thumb__current">
        <OceanCurrentSvg instanceId="thumb" className="at-frame-thumb__current-svg" />
      </span>
      <span className="at-frame-thumb__corner">
        <AbyssFrameCornerSvg className="at-frame-thumb__corner-svg" />
      </span>
      <span className="at-frame-thumb__corner at-frame-thumb__corner--tr">
        <AbyssFrameCornerSvg className="at-frame-thumb__corner-svg" />
      </span>
      <span className="at-frame-thumb__mote at-frame-thumb__mote--1">
        <BioluminescentParticleSvg className="at-frame-thumb__mote-svg" />
      </span>
      <span className="at-frame-thumb__mote at-frame-thumb__mote--2">
        <BioluminescentParticleSvg className="at-frame-thumb__mote-svg" />
      </span>
      <span className="at-frame-thumb__mote at-frame-thumb__mote--3">
        <BioluminescentParticleSvg className="at-frame-thumb__mote-svg" />
      </span>
    </div>
  );
}
