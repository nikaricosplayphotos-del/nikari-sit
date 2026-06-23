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
import { sayuriLlyCollaboratorConfig } from "./config";
import { FALLING_PETALS, type FallingPetalSpec } from "./fallingPetals";
import { SbCollaboratorHeroBackground } from "./SbCollaboratorHeroBackground";
import {
  FloralFrameCornerSvg,
  FloralFrameLineAccentSvg,
  SakuraPetalMarkSvg,
  SpiritEnergyWispsSvg
} from "./SpiritFloraSvg";
import "./sayuri-spirit-animation-pause.css";
import "./profile-card.css";

export const SAYURI_SPIRIT_ANIMATIONS_PAUSED_CLASS = "sb-collaborator-animations-paused";

function SakuraPetalSvg() {
  return <SakuraPetalMarkSvg className="sb-collaborator-card__falling-petal-svg" />;
}

function FallingPetal({ petal }: { petal: FallingPetalSpec }) {
  const isCorner = petal.origin !== "random-top";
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
    "--petal-drift": petal.drift,
    "--petal-blur": `${petal.blur}px`
  } as CSSProperties;

  return (
    <span className="sb-collaborator-card__falling-petal-track" style={petalStyle}>
      <span className="sb-collaborator-card__falling-petal-mover">
        <span
          className={[
            "sb-collaborator-card__falling-petal",
            isCorner ? "sb-collaborator-card__falling-petal--from-corner" : "",
            petal.blur > 0 ? "sb-collaborator-card__falling-petal--soft" : ""
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <SakuraPetalSvg />
        </span>
      </span>
    </span>
  );
}

export type SayuriLlyProfileHeaderCardProps = CollaboratorProfileHeaderProps;

/** Card Colaborador Spirit Blossom — skin exclusiva sayuri_lly. */
export function SayuriLlyProfileHeaderCard({
  cosplayer,
  profile,
  linked,
  userIdentity,
  draftTheme,
  useExternalThemeRoot
}: SayuriLlyProfileHeaderCardProps) {
  const config = sayuriLlyCollaboratorConfig;
  const fallbackLabel = cosplayerDisplayLabel(cosplayer);
  const rawLabel = profile?.display_name?.trim() || fallbackLabel;
  const title = toCollaboratorDisplayTitle(rawLabel);
  const hasAdminProfile = Boolean(profile?.display_name?.trim() || profile?.external_url);
  const { ref, isPaused: viewportPaused } = useCelestialLilyViewportPause<HTMLDivElement>();
  const lightboxInteractive = useLightboxInteractive();
  const isPaused = viewportPaused || lightboxInteractive;
  const rootClassName = [
    "sb-collaborator-card",
    userIdentity ? "sb-collaborator-card--unified" : "",
    isPaused ? SAYURI_SPIRIT_ANIMATIONS_PAUSED_CLASS : ""
  ]
    .filter(Boolean)
    .join(" ");

  const card = (
    <div ref={ref} className={rootClassName}>
      <div className="sb-collaborator-card__inner glass-panel sb-collaborator-card__inner--spirit relative overflow-hidden rounded-[1.33rem] px-5 py-5 sm:rounded-[1.95rem] sm:px-7 sm:py-6 md:px-8 md:py-7">
        <div className="sb-collaborator-card__layer sb-collaborator-card__layer--art" aria-hidden>
          {config.heroImage ? (
            <SbCollaboratorHeroBackground
              src={config.heroImage}
              alt={config.heroImageAlt}
              objectPosition={config.heroImageObjectPosition}
            />
          ) : null}
        </div>

        <div className="sb-collaborator-card__layer sb-collaborator-card__layer--shade" aria-hidden />

        <div className="sb-collaborator-card__layer sb-collaborator-card__layer--fx" aria-hidden>
          <div className="sb-collaborator-card__pulse" />
          <div className="sb-collaborator-card__glow sb-collaborator-card__glow--left" />
          <div className="sb-collaborator-card__glow sb-collaborator-card__glow--right" />
          <div className="sb-collaborator-card__spirit-veils" aria-hidden>
            <span className="sb-collaborator-card__spirit-wisp sb-collaborator-card__spirit-wisp--title">
              <SpiritEnergyWispsSvg instanceId="title" className="sb-collaborator-card__spirit-wisp-svg" />
            </span>
            <span className="sb-collaborator-card__spirit-wisp sb-collaborator-card__spirit-wisp--desc">
              <SpiritEnergyWispsSvg
                instanceId="desc"
                className="sb-collaborator-card__spirit-wisp-svg sb-collaborator-card__spirit-wisp-svg--desc"
              />
            </span>
          </div>
          <div className="sb-collaborator-card__garden-center">
            <span className="sb-collaborator-card__garden-mist" aria-hidden />
            <span className="sb-collaborator-card__garden-mist sb-collaborator-card__garden-mist--depth" aria-hidden />
          </div>
          <div className="sb-collaborator-card__spirit-orb" />
        </div>

        <div className="sb-collaborator-card__layer sb-collaborator-card__layer--frame" aria-hidden>
          <div className="sb-collaborator-card__floral-frame">
            <span className="sb-collaborator-card__floral-frame-line sb-collaborator-card__floral-frame-line--top" />
            <span className="sb-collaborator-card__floral-frame-line sb-collaborator-card__floral-frame-line--bottom" />
            <span className="sb-collaborator-card__floral-frame-line sb-collaborator-card__floral-frame-line--left" />
            <span className="sb-collaborator-card__floral-frame-line sb-collaborator-card__floral-frame-line--right" />
            <span className="sb-collaborator-card__floral-frame-accent sb-collaborator-card__floral-frame-accent--top-l">
              <FloralFrameLineAccentSvg className="sb-collaborator-card__floral-frame-accent-svg" />
            </span>
            <span className="sb-collaborator-card__floral-frame-accent sb-collaborator-card__floral-frame-accent--top-r">
              <FloralFrameLineAccentSvg className="sb-collaborator-card__floral-frame-accent-svg" />
            </span>
            <span className="sb-collaborator-card__floral-frame-accent sb-collaborator-card__floral-frame-accent--left-t">
              <FloralFrameLineAccentSvg className="sb-collaborator-card__floral-frame-accent-svg sb-collaborator-card__floral-frame-accent-svg--vertical" />
            </span>
            <span className="sb-collaborator-card__floral-frame-accent sb-collaborator-card__floral-frame-accent--right-t">
              <FloralFrameLineAccentSvg className="sb-collaborator-card__floral-frame-accent-svg sb-collaborator-card__floral-frame-accent-svg--vertical" />
            </span>
            <span className="sb-collaborator-card__floral-frame-corner sb-collaborator-card__floral-frame-corner--tl">
              <FloralFrameCornerSvg className="sb-collaborator-card__floral-frame-corner-svg" />
            </span>
            <span className="sb-collaborator-card__floral-frame-corner sb-collaborator-card__floral-frame-corner--tr">
              <FloralFrameCornerSvg className="sb-collaborator-card__floral-frame-corner-svg" />
            </span>
            <span className="sb-collaborator-card__floral-frame-corner sb-collaborator-card__floral-frame-corner--bl">
              <FloralFrameCornerSvg className="sb-collaborator-card__floral-frame-corner-svg" />
            </span>
            <span className="sb-collaborator-card__floral-frame-corner sb-collaborator-card__floral-frame-corner--br">
              <FloralFrameCornerSvg className="sb-collaborator-card__floral-frame-corner-svg" />
            </span>
          </div>
        </div>

        <div className="sb-collaborator-card__layer sb-collaborator-card__layer--petals" aria-hidden>
          <div className="sb-collaborator-card__falling-petals">
            {FALLING_PETALS.map((petal) => (
              <FallingPetal key={petal.id} petal={petal} />
            ))}
          </div>
        </div>

        <span className="sb-collaborator-card__seal" aria-label="Colaborador Spirit Blossom">
          <span className="sb-collaborator-card__seal-text">{config.memberSealLabel}</span>
        </span>

        {userIdentity ? (
          <CollaboratorIdentityCrown {...userIdentity} cardPrefix="sb-collaborator-card" settingsVariant="spirit-blossom" />
        ) : null}

        <div className={`sb-collaborator-card__content${userIdentity ? " sb-collaborator-card__content--unified" : ""}`}>
          <p className="sb-collaborator-card__eyebrow">{config.eyebrow}</p>

          <div className="sb-collaborator-card__title-row">
            <h1 className="sb-collaborator-card__title">{title}</h1>
          </div>

          {typeof linked === "boolean" ? <LinkedProfileIndicator linked={linked} /> : null}

          {hasAdminProfile && rawLabel !== fallbackLabel ? (
            <p className="sb-collaborator-card__alias">Registrado nas fotos como {fallbackLabel}</p>
          ) : null}

          {!userIdentity ? <p className="sb-collaborator-card__description">{config.description}</p> : null}

          <div className="sb-collaborator-card__divider" aria-hidden />

          <ul className="sb-collaborator-card__features">
            {config.features.map(({ icon, label }) => (
              <li key={label} className="sb-collaborator-card__feature">
                <span className="sb-collaborator-card__feature-icon" aria-hidden>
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
    <PublishedThemeRoot themeId="spirit-blossom" draftTheme={draftTheme}>
      {card}
    </PublishedThemeRoot>
  );
}
