"use client";

import {
  LilySideSprayBackSvg,
  LilySideSprayFrontSvg,
  LilySideSprayMidSvg
} from "./CelestialFloraSvg";
import type { LilyDepth } from "./livingLilies";

/** Ramos laterais fixos — crescimento orgânico de baixo para cima por plano de profundidade. */
export function CardSideLilySpray({ depth }: { depth: LilyDepth }) {
  const SpraySvg =
    depth === "back" ? LilySideSprayBackSvg : depth === "mid" ? LilySideSprayMidSvg : LilySideSprayFrontSvg;

  return (
    <>
      <div className={`lc-collaborator-card__side-spray lc-collaborator-card__side-spray--left lc-collaborator-card__side-spray--${depth}`}>
        <div className="lc-collaborator-card__side-spray-grow lc-collaborator-card__side-spray-grow--left">
          <SpraySvg className="lc-collaborator-card__side-spray-svg" />
        </div>
      </div>
      <div className={`lc-collaborator-card__side-spray lc-collaborator-card__side-spray--right lc-collaborator-card__side-spray--${depth}`}>
        <div className="lc-collaborator-card__side-spray-grow lc-collaborator-card__side-spray-grow--right">
          <SpraySvg className="lc-collaborator-card__side-spray-svg" />
        </div>
      </div>
    </>
  );
}
