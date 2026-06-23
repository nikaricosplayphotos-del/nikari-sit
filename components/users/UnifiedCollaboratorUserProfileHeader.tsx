"use client";

import { resolveCollaboratorProfileHeaderCard } from "@/collaborator/registry";
import type { CollaboratorUnifiedUserIdentity } from "@/collaborator/shared/unifiedIdentity";
import { resolveThemeCard } from "@/lib/themes/cardRegistry";
import type { LinkedCosplayerCardData } from "@/lib/users/linkedCosplayer";

type UnifiedCollaboratorUserProfileHeaderProps = {
  linkedCosplayer: LinkedCosplayerCardData;
  userIdentity: CollaboratorUnifiedUserIdentity;
};

export function UnifiedCollaboratorUserProfileHeader({
  linkedCosplayer,
  userIdentity
}: UnifiedCollaboratorUserProfileHeaderProps) {
  const ThemeCard = resolveThemeCard(linkedCosplayer.themeId);
  const ProfileHeaderCard = ThemeCard ?? resolveCollaboratorProfileHeaderCard(linkedCosplayer.slug);

  return (
    <ProfileHeaderCard
      cosplayer={linkedCosplayer.cosplayer}
      profile={linkedCosplayer.profile}
      userIdentity={userIdentity}
    />
  );
}
