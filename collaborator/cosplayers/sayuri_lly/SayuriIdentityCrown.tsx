"use client";

import { getAvatarImageStyle } from "@/lib/users/avatar";
import { UserAccountSettings } from "@/components/users/UserAccountSettings";
import type { SayuriUnifiedUserIdentity } from "./unifiedIdentity";

function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

type SayuriIdentityCrownProps = SayuriUnifiedUserIdentity;

export function SayuriIdentityCrown({
  displayName,
  memberSince,
  avatar,
  isOwnProfile,
  canEditAvatar,
  onEditAvatar,
  currentEmail
}: SayuriIdentityCrownProps) {
  const canEditAvatarPhoto = canEditAvatar && Boolean(onEditAvatar);
  const initials = initialsFromName(displayName);

  const avatarCircle = (
    <div className="sb-collaborator-card__identity-avatar">
      {avatar.image ? (
        <img
          src={avatar.image.src}
          alt=""
          className="sb-collaborator-card__identity-avatar-img"
          style={getAvatarImageStyle(avatar.image)}
          draggable={false}
        />
      ) : (
        <span className="sb-collaborator-card__identity-avatar-initials">{initials}</span>
      )}
      {canEditAvatarPhoto && !avatar.image ? (
        <span className="sb-collaborator-card__identity-avatar-hint" aria-hidden>
          Alterar
        </span>
      ) : canEditAvatarPhoto ? (
        <span className="sb-collaborator-card__identity-avatar-hint sb-collaborator-card__identity-avatar-hint--hover" aria-hidden>
          Alterar
        </span>
      ) : null}
    </div>
  );

  return (
    <div className="sb-collaborator-card__identity-crown">
      {isOwnProfile && currentEmail ? (
        <div className="sb-collaborator-card__settings-anchor">
          <UserAccountSettings
            currentEmail={currentEmail}
            canEditAvatar={canEditAvatar}
            onEditAvatar={onEditAvatar}
            triggerClassName="sb-collaborator-card__settings-trigger"
            variant="spirit-blossom"
          />
        </div>
      ) : null}

      <div className="sb-collaborator-card__identity-aura-bridge" aria-hidden />

      <div className="sb-collaborator-card__identity-stack">
        <div className="sb-collaborator-card__identity-avatar-wrap">
          <span className="sb-collaborator-card__identity-aura sb-collaborator-card__identity-aura--outer" aria-hidden />
          <span className="sb-collaborator-card__identity-aura sb-collaborator-card__identity-aura--inner" aria-hidden />
          {canEditAvatarPhoto ? (
            <button type="button" className="sb-collaborator-card__identity-avatar-button" onClick={onEditAvatar} aria-label="Alterar foto de perfil">
              {avatarCircle}
            </button>
          ) : (
            avatarCircle
          )}
        </div>

        <div className="sb-collaborator-card__identity-inscription">
          <p className="sb-collaborator-card__identity-name">{displayName}</p>
          <p className="sb-collaborator-card__identity-since">Membro desde {memberSince}</p>
          {isOwnProfile ? (
            <p className="sb-collaborator-card__identity-note"></p>
          ) : null}
        </div>
      </div>

      <div className="sb-collaborator-card__identity-meridian" aria-hidden />
    </div>
  );
}
