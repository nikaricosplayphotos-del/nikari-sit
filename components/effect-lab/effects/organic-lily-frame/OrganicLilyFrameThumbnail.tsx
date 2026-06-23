import { LilySideSprayFrontSvg } from "@/collaborator/cosplayers/lily_cyber/CelestialFloraSvg";
import "./organic-lily-frame.css";

export function OrganicLilyFrameThumbnail() {
  return (
    <div className="ol-frame-thumb" aria-hidden>
      <div className="ol-frame-thumb__glow" />
      <div className="ol-frame-thumb__photo" />
      <div className="ol-frame-thumb__border" />
      <div className="ol-frame-thumb__atmosphere" />
      <div className="ol-frame-thumb__spray ol-frame-thumb__spray--bl">
        <LilySideSprayFrontSvg className="ol-frame-thumb__lily" />
      </div>
      <div className="ol-frame-thumb__spray ol-frame-thumb__spray--br">
        <LilySideSprayFrontSvg className="ol-frame-thumb__lily" />
      </div>
    </div>
  );
}
