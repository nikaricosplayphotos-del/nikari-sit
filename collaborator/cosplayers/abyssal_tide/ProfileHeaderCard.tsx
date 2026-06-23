"use client";

import type { CSSProperties } from "react";

import { useLightboxInteractive } from "@/contexts/LightboxContext";
import { cosplayerDisplayLabel } from "@/lib/photos/cosplayer";
import { toCollaboratorDisplayTitle } from "@/collaborator/shared/utils";
import { CollaboratorIdentityCrown } from "@/collaborator/shared/components/CollaboratorIdentityCrown";
import { LinkedProfileIndicator } from "@/collaborator/shared/components/LinkedProfileIndicator";
import type { CollaboratorProfileHeaderProps } from "@/collaborator/shared/types";
import { PublishedThemeRoot } from "@/components/effect-lab/PublishedThemeRoot";
import { useCelestialLilyViewportPause } from "@/collaborator/cosplayers/lily_cyber/celestialLilyAnimationPause";
import {
  AbyssFrameAccentSvg,
  AbyssFrameCornerSvg,
  BioluminescentParticleSvg
} from "@/components/effect-lab/effects/abyssal-tide/AbyssOceanSvg";
import { AbyssalTideOceanFx } from "@/components/effect-lab/effects/abyssal-tide/AbyssalTideOceanFx";
import { PLANKTON, type PlanktonSpec } from "@/components/effect-lab/effects/abyssal-tide/abyssParticles";
import { abyssalTideCollaboratorConfig } from "./config";
import "@/components/effect-lab/effects/abyssal-tide/abyss-creatures.css";
import "./profile-card.css";

export const ABYSSAL_TIDE_ANIMATIONS_PAUSED_CLASS = "atc-collaborator-animations-paused";

function PlanktonMote({ mote }: { mote: PlanktonSpec }) {
  const style = {
    "--p-left": mote.left,
    "--p-size": `${mote.size}px`,
    "--p-color": mote.color,
    "--p-opacity": mote.opacity,
    "--p-duration": `${mote.duration}s`,
    "--p-delay": `${mote.delay}s`,
    "--p-drift": `${mote.drift}px`,
    "--p-blur": `${mote.blur}px`,
    zIndex: mote.z
  } as CSSProperties;

  return (
    <span className="atc-collaborator-card__plankton-track" style={style}>
      <span className="atc-collaborator-card__plankton-mover">
        <span
          className={[
            "atc-collaborator-card__plankton-mote",
            mote.blur > 0 ? "atc-collaborator-card__plankton-mote--soft" : ""
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <BioluminescentParticleSvg className="atc-collaborator-card__plankton-svg" />
        </span>
      </span>
    </span>
  );
}

/** Card Colaborador Abyssal Tide — skin oceânica exclusiva. */
export function AbyssalTideProfileHeaderCard({
  cosplayer,
  profile,
  linked,
  userIdentity,
  draftTheme,
  useExternalThemeRoot
}: CollaboratorProfileHeaderProps) {
  const config = abyssalTideCollaboratorConfig;
  const fallbackLabel = cosplayerDisplayLabel(cosplayer);
  const rawLabel = profile?.display_name?.trim() || fallbackLabel;
  const title = toCollaboratorDisplayTitle(rawLabel);
  const hasAdminProfile = Boolean(profile?.display_name?.trim() || profile?.external_url);
  const { ref, isPaused: viewportPaused } = useCelestialLilyViewportPause<HTMLDivElement>();
  const lightboxInteractive = useLightboxInteractive();
  const isPaused = viewportPaused || lightboxInteractive;
  const rootClassName = [
    "atc-collaborator-card",
    userIdentity ? "atc-collaborator-card--unified" : "",
    isPaused ? ABYSSAL_TIDE_ANIMATIONS_PAUSED_CLASS : ""
  ]
    .filter(Boolean)
    .join(" ");

  const card = (
    <div ref={ref} className={rootClassName}>
      <div className="atc-collaborator-card__inner glass-panel relative overflow-hidden rounded-[1.33rem] px-5 py-5 sm:rounded-[1.95rem] sm:px-7 sm:py-6 md:px-8 md:py-7">
        <div className="atc-collaborator-card__layer atc-collaborator-card__layer--art" aria-hidden />

        <div className="atc-collaborator-card__layer atc-collaborator-card__layer--shade" aria-hidden />

        <div className="atc-collaborator-card__layer atc-collaborator-card__layer--fx" aria-hidden>
          <AbyssalTideOceanFx prefix="atc-collaborator-card" instanceId="card" />
        </div>

        <div className="atc-collaborator-card__layer atc-collaborator-card__layer--frame" aria-hidden>
          <div className="atc-collaborator-card__coral-frame">
            <span className="atc-collaborator-card__coral-line atc-collaborator-card__coral-line--top" />
            <span className="atc-collaborator-card__coral-line atc-collaborator-card__coral-line--bottom" />
            <span className="atc-collaborator-card__coral-line atc-collaborator-card__coral-line--left" />
            <span className="atc-collaborator-card__coral-line atc-collaborator-card__coral-line--right" />
            <span className="atc-collaborator-card__coral-accent atc-collaborator-card__coral-accent--top">
              <AbyssFrameAccentSvg className="atc-collaborator-card__coral-accent-svg" />
            </span>
            <span className="atc-collaborator-card__coral-accent atc-collaborator-card__coral-accent--bottom">
              <AbyssFrameAccentSvg className="atc-collaborator-card__coral-accent-svg" />
            </span>
            <span className="atc-collaborator-card__coral-corner atc-collaborator-card__coral-corner--tl">
              <AbyssFrameCornerSvg className="atc-collaborator-card__coral-corner-svg" />
            </span>
            <span className="atc-collaborator-card__coral-corner atc-collaborator-card__coral-corner--tr">
              <AbyssFrameCornerSvg className="atc-collaborator-card__coral-corner-svg" />
            </span>
            <span className="atc-collaborator-card__coral-corner atc-collaborator-card__coral-corner--bl">
              <AbyssFrameCornerSvg className="atc-collaborator-card__coral-corner-svg" />
            </span>
            <span className="atc-collaborator-card__coral-corner atc-collaborator-card__coral-corner--br">
              <AbyssFrameCornerSvg className="atc-collaborator-card__coral-corner-svg" />
            </span>
          </div>
        </div>

        <div className="atc-collaborator-card__layer atc-collaborator-card__layer--plankton" aria-hidden>
          <div className="atc-collaborator-card__plankton">
            {PLANKTON.map((mote) => (
              <PlanktonMote key={mote.id} mote={mote} />
            ))}
          </div>
        </div>

        <span className="atc-collaborator-card__seal" aria-label="Colaborador Abyssal Tide">
          <span className="atc-collaborator-card__seal-text">{config.memberSealLabel}</span>
        </span>

        {userIdentity ? <CollaboratorIdentityCrown {...userIdentity} cardPrefix="atc-collaborator-card" /> : null}

        <div className={`atc-collaborator-card__content${userIdentity ? " atc-collaborator-card__content--unified" : ""}`}>
          <p className="atc-collaborator-card__eyebrow">{config.eyebrow}</p>

          <div className="atc-collaborator-card__title-row">
            <h1 className="atc-collaborator-card__title">{title}</h1>
          </div>

          {typeof linked === "boolean" ? <LinkedProfileIndicator linked={linked} /> : null}

          {hasAdminProfile && rawLabel !== fallbackLabel ? (
            <p className="atc-collaborator-card__alias">Registrado nas fotos como {fallbackLabel}</p>
          ) : null}

          {!userIdentity ? <p className="atc-collaborator-card__description">{config.description}</p> : null}

          <div className="atc-collaborator-card__divider" aria-hidden />

          <ul className="atc-collaborator-card__features">
            {config.features.map(({ icon, label }) => (
              <li key={label} className="atc-collaborator-card__feature">
                <span className="atc-collaborator-card__feature-icon" aria-hidden>
                  {icon}
                </span>
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );

  if (useExternalThemeRoot) {
    return card;
  }

  return (
    <PublishedThemeRoot themeId="abyssal-tide" draftTheme={draftTheme}>
      {card}
    </PublishedThemeRoot>
  );
}
