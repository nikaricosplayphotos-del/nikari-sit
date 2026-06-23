import { resolveCollaboratorProfileHeaderCard } from "@/collaborator/registry";
import { resolveThemeCard } from "@/lib/themes/cardRegistry";
import type { CollaboratorProfileHeaderProps } from "@/collaborator/shared/types";

type CollaboratorProfileHeaderResolverProps = CollaboratorProfileHeaderProps & {
  slug: string;
  /** Assigned theme id (from collaborator_cosplayers.theme_id). */
  themeId?: string | null;
};

/**
 * Renders the collaborator card. Resolution order:
 *  1. Assigned theme_id → theme Card (the unified Theme System).
 *  2. Legacy slug → custom folder card (backward compatibility).
 *  3. _default template.
 */
export function CollaboratorProfileHeader({
  slug,
  themeId,
  cosplayer,
  profile,
  linked
}: CollaboratorProfileHeaderResolverProps) {
  const ThemeCard = resolveThemeCard(themeId);
  const ProfileHeaderCard = ThemeCard ?? resolveCollaboratorProfileHeaderCard(slug);
  return <ProfileHeaderCard cosplayer={cosplayer} profile={profile} linked={linked} />;
}
