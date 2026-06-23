"use client";

import type { CSSProperties } from "react";
import { useLightboxInteractive } from "@/contexts/LightboxContext";
import { cosplayerDisplayLabel } from "@/lib/photos/cosplayer";
import { toCollaboratorDisplayTitle } from "@/collaborator/shared/utils";
import { PublishedThemeRoot } from "@/components/effect-lab/PublishedThemeRoot";
import { CollaboratorIdentityCrown } from "@/collaborator/shared/components/CollaboratorIdentityCrown";
import { LinkedProfileIndicator } from "@/collaborator/shared/components/LinkedProfileIndicator";
import type { CollaboratorProfileHeaderProps } from "@/collaborator/shared/types";
import {
  LilyFrameCornerAccentSvg,
  LilyFrameCornerBottomSvg,
  LilyFrameLineAccentSvg,
  LilyPetalMarkSvg,
  StaticLilyPetalSvg
} from "./CelestialFloraSvg";
import { CardSideLilySpray } from "./CardSideLilySpray";
import { LivingLilyField } from "./LivingLilyField";
import {
  CELESTIAL_LILY_ANIMATIONS_PAUSED_CLASS,
  CelestialLilyAnimationProvider,
  useCelestialLilyViewportPause
} from "./celestialLilyAnimationPause";
import { lilyCyberCollaboratorConfig } from "./config";
import { FALLING_LILY_PETALS, type FallingLilyPetalSpec } from "./fallingPetals";
import "./celestial-lily-animation-pause.css";
import "./profile-card.css";

function LilyPetalSvg() {
  return <LilyPetalMarkSvg className="lc-collaborator-card__falling-petal-svg" />;
}

function FallingLilyPetal({ petal }: { petal: FallingLilyPetalSpec }) {
  const petalStyle = {
    "--petal-left": petal.left,
    "--petal-start-top": petal.startTop,
    "--petal-rot-start": `${petal.rotStart}deg`,
    "--petal-rot-end": `${petal.rotEnd}deg`,
    "--petal-width": `${petal.width}px`,
    "--petal-height": `${petal.height}px`,
    "--petal-opacity": petal.opacity,
    "--petal-color": petal.color,
    "--petal-z": petal.zIndex,
    "--petal-duration": `${petal.duration}s`,
    "--petal-delay": `${petal.delay}s`,
    "--petal-drift": petal.drift
  } as CSSProperties;

  return (
    <span className="lc-collaborator-card__falling-petal-track" style={petalStyle}>
      <span className="lc-collaborator-card__falling-petal-mover">
        <span className="lc-collaborator-card__falling-petal">
          <LilyPetalSvg />
        </span>
      </span>
    </span>
  );
}

/** Card Colaborador Celestial Lily — skin exclusiva lily_cyber (Cyrene). */
export function LilyCyberProfileHeaderCard({
  cosplayer,
  profile,
  linked,
  userIdentity,
  draftTheme,
  useExternalThemeRoot
}: CollaboratorProfileHeaderProps) {
  const config = lilyCyberCollaboratorConfig;
  const fallbackLabel = cosplayerDisplayLabel(cosplayer);
  const rawLabel = profile?.display_name?.trim() || fallbackLabel;
  const title = toCollaboratorDisplayTitle(rawLabel);
  const hasAdminProfile = Boolean(profile?.display_name?.trim() || profile?.external_url);
  const { ref, isPaused: viewportPaused, hasEnteredView } = useCelestialLilyViewportPause<HTMLDivElement>();
  const lightboxInteractive = useLightboxInteractive();
  const isPaused = viewportPaused || lightboxInteractive;
  const rootClassName = [
    "lc-collaborator-card",
    userIdentity ? "lc-collaborator-card--unified" : "",
    isPaused ? CELESTIAL_LILY_ANIMATIONS_PAUSED_CLASS : ""
  ]
    .filter(Boolean)
    .join(" ");

  const card = (
    <CelestialLilyAnimationProvider isPaused={isPaused} hasEnteredView={hasEnteredView}>
      <div ref={ref} className={rootClassName}>
      <div className="lc-collaborator-card__inner glass-panel lc-collaborator-card__inner--celestial relative overflow-hidden rounded-[1.33rem] px-5 py-5 sm:rounded-[1.95rem] sm:px-7 sm:py-6 md:px-8 md:py-7">
        <div className="lc-collaborator-card__layer lc-collaborator-card__layer--art" aria-hidden />

        <div className="lc-collaborator-card__layer lc-collaborator-card__layer--light" aria-hidden />

        <div className="lc-collaborator-card__layer lc-collaborator-card__layer--vignette" aria-hidden />

        {hasEnteredView ? (
          <>
            <div className="lc-collaborator-card__layer lc-collaborator-card__layer--petals" aria-hidden>
              <div className="lc-collaborator-card__falling-petals">
                {FALLING_LILY_PETALS.map((petal) => (
                  <FallingLilyPetal key={petal.id} petal={petal} />
                ))}
              </div>
            </div>

            <div className="lc-collaborator-card__layer lc-collaborator-card__layer--depth-base" aria-hidden />

            <div className="lc-collaborator-card__layer lc-collaborator-card__layer--fx" aria-hidden>
              <div className="lc-collaborator-card__celestial-pulse" />
            </div>

            <div className="lc-collaborator-card__layer lc-collaborator-card__layer--lilies-back" aria-hidden>
              <CardSideLilySpray depth="back" />
              <LivingLilyField depth="back" />
            </div>

            <div className="lc-collaborator-card__layer lc-collaborator-card__layer--lilies-mid" aria-hidden>
              <CardSideLilySpray depth="mid" />
              <LivingLilyField depth="mid" />
            </div>

            <div className="lc-collaborator-card__layer lc-collaborator-card__layer--lilies-front" aria-hidden>
              <CardSideLilySpray depth="front" />
              <LivingLilyField depth="front" />
            </div>
          </>
        ) : null}

        <div className="lc-collaborator-card__layer lc-collaborator-card__layer--frame" aria-hidden>
          <div className="lc-collaborator-card__floral-frame">
            <span className="lc-collaborator-card__floral-frame-line lc-collaborator-card__floral-frame-line--top" />
            <span className="lc-collaborator-card__floral-frame-line lc-collaborator-card__floral-frame-line--bottom" />
            <span className="lc-collaborator-card__floral-frame-line lc-collaborator-card__floral-frame-line--left" />
            <span className="lc-collaborator-card__floral-frame-line lc-collaborator-card__floral-frame-line--right" />
            <span className="lc-collaborator-card__floral-frame-accent lc-collaborator-card__floral-frame-accent--top-l">
              <LilyFrameLineAccentSvg className="lc-collaborator-card__floral-frame-accent-svg" />
            </span>
            <span className="lc-collaborator-card__floral-frame-accent lc-collaborator-card__floral-frame-accent--top-r">
              <LilyFrameLineAccentSvg className="lc-collaborator-card__floral-frame-accent-svg" />
            </span>
            <span className="lc-collaborator-card__floral-frame-accent lc-collaborator-card__floral-frame-accent--left-t">
              <LilyFrameLineAccentSvg className="lc-collaborator-card__floral-frame-accent-svg lc-collaborator-card__floral-frame-accent-svg--vertical" />
            </span>
            <span className="lc-collaborator-card__floral-frame-accent lc-collaborator-card__floral-frame-accent--right-t">
              <LilyFrameLineAccentSvg className="lc-collaborator-card__floral-frame-accent-svg lc-collaborator-card__floral-frame-accent-svg--vertical" />
            </span>
            <span className="lc-collaborator-card__floral-frame-corner lc-collaborator-card__floral-frame-corner--tl">
              <LilyFrameCornerAccentSvg className="lc-collaborator-card__floral-frame-corner-svg" />
            </span>
            <span className="lc-collaborator-card__floral-frame-corner lc-collaborator-card__floral-frame-corner--tr">
              <LilyFrameCornerAccentSvg className="lc-collaborator-card__floral-frame-corner-svg" />
            </span>
            <span className="lc-collaborator-card__floral-frame-corner lc-collaborator-card__floral-frame-corner--bl">
              <LilyFrameCornerBottomSvg className="lc-collaborator-card__floral-frame-corner-svg" />
            </span>
            <span className="lc-collaborator-card__floral-frame-corner lc-collaborator-card__floral-frame-corner--br">
              <LilyFrameCornerBottomSvg className="lc-collaborator-card__floral-frame-corner-svg" />
            </span>
            <span className="lc-collaborator-card__static-petal lc-collaborator-card__static-petal--1">
              <StaticLilyPetalSvg className="lc-collaborator-card__static-petal-svg" />
            </span>
            <span className="lc-collaborator-card__static-petal lc-collaborator-card__static-petal--2">
              <StaticLilyPetalSvg className="lc-collaborator-card__static-petal-svg" />
            </span>
          </div>
        </div>

        <span className="lc-collaborator-card__seal" aria-label="Colaborador Celestial Lily">
          <span className="lc-collaborator-card__seal-text">{config.memberSealLabel}</span>
        </span>

        {userIdentity ? <CollaboratorIdentityCrown {...userIdentity} cardPrefix="lc-collaborator-card" /> : null}

        <div className={`lc-collaborator-card__content${userIdentity ? " lc-collaborator-card__content--unified" : ""}`}>
          <p className="lc-collaborator-card__eyebrow">{config.eyebrow}</p>

          <div className="lc-collaborator-card__title-row">
            <h1 className="lc-collaborator-card__title">{title}</h1>
          </div>

          {typeof linked === "boolean" ? <LinkedProfileIndicator linked={linked} /> : null}

          {hasAdminProfile && rawLabel !== fallbackLabel ? (
            <p className="lc-collaborator-card__alias">Registrado nas fotos como {fallbackLabel}</p>
          ) : null}

          {!userIdentity ? <p className="lc-collaborator-card__description">{config.description}</p> : null}

          <div className="lc-collaborator-card__divider" aria-hidden />

          <ul className="lc-collaborator-card__features">
            {config.features.map(({ icon, label }) => (
              <li key={label} className="lc-collaborator-card__feature">
                <span className="lc-collaborator-card__feature-icon" aria-hidden>
                  {icon}
                </span>
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      </div>
    </CelestialLilyAnimationProvider>
  );

  if (useExternalThemeRoot) {
    return card;
  }

  return (
    <PublishedThemeRoot themeId="celestial-lily" draftTheme={draftTheme}>
      {card}
    </PublishedThemeRoot>
  );
}
