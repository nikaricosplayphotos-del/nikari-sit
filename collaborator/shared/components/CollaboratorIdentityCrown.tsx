"use client";

import { getAvatarImageStyle } from "@/lib/users/avatar";
import { UserAccountSettings } from "@/components/users/UserAccountSettings";
import type { CollaboratorUnifiedUserIdentity } from "@/collaborator/shared/unifiedIdentity";

function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

type CollaboratorIdentityCrownProps = CollaboratorUnifiedUserIdentity & {
  cardPrefix: "sb-collaborator-card" | "lc-collaborator-card" | "atc-collaborator-card";
  settingsVariant?: "default" | "spirit-blossom";
};

export function CollaboratorIdentityCrown({
  cardPrefix,
  settingsVariant = "default",
  displayName,
  memberSince,
  avatar,
  isOwnProfile,
  canEditAvatar,
  onEditAvatar,
  currentEmail,
  roleBadge
}: CollaboratorIdentityCrownProps) {
  const canEditAvatarPhoto = canEditAvatar && Boolean(onEditAvatar);
  const initials = initialsFromName(displayName);

  const avatarCircle = (
    <div className={`${cardPrefix}__identity-avatar`}>
      {avatar.image ? (
        <img
          src={avatar.image.src}
          alt=""
          className={`${cardPrefix}__identity-avatar-img`}
          style={getAvatarImageStyle(avatar.image)}
          draggable={false}
        />
      ) : (
        <span className={`${cardPrefix}__identity-avatar-initials`}>{initials}</span>
      )}
      {canEditAvatarPhoto && !avatar.image ? (
        <span className={`${cardPrefix}__identity-avatar-hint`} aria-hidden>
          Alterar
        </span>
      ) : canEditAvatarPhoto ? (
        <span className={`${cardPrefix}__identity-avatar-hint ${cardPrefix}__identity-avatar-hint--hover`} aria-hidden>
          Alterar
        </span>
      ) : null}
    </div>
  );

  return (
    <div className={`${cardPrefix}__identity-crown`}>
      {isOwnProfile && currentEmail ? (
        <div className={`${cardPrefix}__settings-anchor`}>
          <UserAccountSettings
            currentEmail={currentEmail}
            canEditAvatar={canEditAvatar}
            onEditAvatar={onEditAvatar}
            triggerClassName={`${cardPrefix}__settings-trigger`}
            variant={settingsVariant}
          />
        </div>
      ) : null}

      <div className={`${cardPrefix}__identity-aura-bridge`} aria-hidden />

      <div className={`${cardPrefix}__identity-stack`}>
        <div className={`${cardPrefix}__identity-avatar-wrap`}>
          <span className={`${cardPrefix}__identity-aura ${cardPrefix}__identity-aura--outer`} aria-hidden />
          <span className={`${cardPrefix}__identity-aura ${cardPrefix}__identity-aura--inner`} aria-hidden />
          {canEditAvatarPhoto ? (
            <button
              type="button"
              className={`${cardPrefix}__identity-avatar-button`}
              onClick={onEditAvatar}
              aria-label="Alterar foto de perfil"
            >
              {avatarCircle}
            </button>
          ) : (
            avatarCircle
          )}
        </div>

        <div className={`${cardPrefix}__identity-inscription`}>
          <p className={`${cardPrefix}__identity-name`}>{displayName}</p>
          <p className={`${cardPrefix}__identity-since`}>Membro desde {memberSince}</p>
          {roleBadge ? <p className={`${cardPrefix}__identity-role-badge`}>{roleBadge}</p> : null}
          {isOwnProfile ? (
            <p className={`${cardPrefix}__identity-note`}></p>
          ) : null}
        </div>
      </div>

      <div className={`${cardPrefix}__identity-meridian`} aria-hidden />
    </div>
  );
}
