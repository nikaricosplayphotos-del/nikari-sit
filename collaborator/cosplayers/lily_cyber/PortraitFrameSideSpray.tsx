"use client";

import {
  LilySideSprayBackSvg,
  LilySideSprayFrontSvg,
  LilySideSprayMidSvg
} from "./CelestialFloraSvg";
import type { FrameLilyDepth } from "./portraitFrameLilies";

/** Ramos laterais — crescem da borda externa e invadem levemente a foto. */
export function PortraitFrameSideSpray({ depth }: { depth: FrameLilyDepth }) {
  const SpraySvg =
    depth === "back" ? LilySideSprayBackSvg : depth === "mid" ? LilySideSprayMidSvg : LilySideSprayFrontSvg;

  return (
    <>
      <div className={`clpf__side-spray clpf__side-spray--left clpf__side-spray--${depth}`}>
        <div className={`clpf__side-spray-grow clpf__side-spray-grow--left clpf__side-spray-grow--${depth}`}>
          <SpraySvg className="clpf__side-spray-svg" />
        </div>
      </div>
      <div className={`clpf__side-spray clpf__side-spray--right clpf__side-spray--${depth}`}>
        <div className={`clpf__side-spray-grow clpf__side-spray-grow--right clpf__side-spray-grow--${depth}`}>
          <SpraySvg className="clpf__side-spray-svg" />
        </div>
      </div>
    </>
  );
}
