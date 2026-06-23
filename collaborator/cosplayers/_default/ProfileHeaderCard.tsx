import { cosplayerDisplayLabel } from "@/lib/photos/cosplayer";
import { toCollaboratorDisplayTitle } from "@/collaborator/shared/utils";
import type { CollaboratorProfileHeaderProps } from "@/collaborator/shared/types";
import { LinkedProfileIndicator } from "@/collaborator/shared/components/LinkedProfileIndicator";
import { defaultCollaboratorConfig } from "./config";
import "./profile-card.css";

/** Card Colaborador padrão — template para perfis sem pasta customizada em collaborator/cosplayers/. */
export function DefaultProfileHeaderCard({ cosplayer, profile, linked }: CollaboratorProfileHeaderProps) {
  const config = defaultCollaboratorConfig;
  const fallbackLabel = cosplayerDisplayLabel(cosplayer);
  const rawLabel = profile?.display_name?.trim() || fallbackLabel;
  const title = toCollaboratorDisplayTitle(rawLabel);
  const hasAdminProfile = Boolean(profile?.display_name?.trim() || profile?.external_url);

  return (
    <div className="collaborator-profile-card glass-panel relative overflow-hidden rounded-[1.35rem] px-5 py-5 sm:rounded-[2rem] sm:px-7 sm:py-6 md:px-8 md:py-7">
      <div className="collaborator-profile-card__top-highlight" aria-hidden />
      <div className="collaborator-profile-card__glow" aria-hidden />

      <span className="collaborator-profile-card__sweep" aria-hidden />
      <span className="collaborator-profile-card__corner collaborator-profile-card__corner--tl" aria-hidden />
      <span className="collaborator-profile-card__corner collaborator-profile-card__corner--tr" aria-hidden />
      <span className="collaborator-profile-card__corner collaborator-profile-card__corner--bl" aria-hidden />
      <span className="collaborator-profile-card__corner collaborator-profile-card__corner--br" aria-hidden />
      <span className="collaborator-profile-card__film" aria-hidden />

      <span className="collaborator-profile-card__particles" aria-hidden>
        <span className="collaborator-profile-card__particle" />
        <span className="collaborator-profile-card__particle" />
        <span className="collaborator-profile-card__particle" />
        <span className="collaborator-profile-card__particle" />
        <span className="collaborator-profile-card__particle" />
      </span>

      <svg className="collaborator-profile-card__aperture" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 3l4.5 7.8M21 12h-9M16.5 19.8L12 12M3 12l4.5-7.8M7.5 19.8L12 12" />
      </svg>

      <span className="collaborator-profile-card__seal" aria-label="Colaborador">
        <span className="collaborator-profile-card__seal-shimmer" aria-hidden />
        <span className="collaborator-profile-card__seal-text">{config.memberSealLabel}</span>
        {config.memberSealSubLabel ? (
          <span className="collaborator-profile-card__seal-sub">{config.memberSealSubLabel}</span>
        ) : null}
      </span>

      <div className="collaborator-profile-card__content relative z-[1]">
        <p className="collaborator-profile-card__eyebrow">{config.eyebrow}</p>

        <div className="collaborator-profile-card__title-row">
          <h1 className="collaborator-profile-card__title">{title}</h1>
          <span className="collaborator-profile-card__verified-badge">
            <span className="collaborator-profile-card__verified-text">{config.verifiedBadgeLabel}</span>
          </span>
        </div>

        {typeof linked === "boolean" ? <LinkedProfileIndicator linked={linked} /> : null}

        {hasAdminProfile && rawLabel !== fallbackLabel ? (
          <p className="collaborator-profile-card__alias">Registrado nas fotos como {fallbackLabel}</p>
        ) : null}

        <p className="collaborator-profile-card__description">{config.description}</p>

        <div className="collaborator-profile-card__divider" aria-hidden />

        <ul className="collaborator-profile-card__features">
          {config.features.map(({ icon, label }) => (
            <li key={label} className="collaborator-profile-card__feature">
              <span className="collaborator-profile-card__feature-icon" aria-hidden>
                {icon}
              </span>
              <span>{label}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
