import { FloralFrameCornerSvg, SakuraPetalMarkSvg } from "@/collaborator/cosplayers/sayuri_lly/SpiritFloraSvg";
import "./spirit-blossom-frame.css";

export function SpiritBlossomFrameThumbnail() {
  return (
    <div className="sb-frame-thumb" aria-hidden>
      <div className="sb-frame-thumb__glow" />
      <div className="sb-frame-thumb__photo" />
      <span className="sb-frame-thumb__corner">
        <FloralFrameCornerSvg className="sb-frame-thumb__petal-svg" />
      </span>
      <span className="sb-frame-thumb__corner sb-frame-thumb__corner--tr">
        <FloralFrameCornerSvg className="sb-frame-thumb__petal-svg" />
      </span>
      <SakuraPetalMarkSvg className="sb-frame-thumb__petal sb-frame-thumb__petal--tl" />
      <SakuraPetalMarkSvg className="sb-frame-thumb__petal" />
    </div>
  );
}
