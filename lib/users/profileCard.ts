import { getLinkedCosplayerCardData } from "@/lib/users/linkedCosplayer";
import { buildThemedProfileCardData } from "@/lib/users/themedProfile";
import type { PublicUserProfile } from "@/lib/types";

type ProfileCardSource = Pick<PublicUserProfile, "display_name" | "linked_cosplayer_slug" | "profile_theme_id">;

export async function resolveUserProfileCardData(profile: ProfileCardSource) {
  const linkedSlug = profile.linked_cosplayer_slug?.trim().toLowerCase();

  if (linkedSlug) {
    return getLinkedCosplayerCardData(linkedSlug);
  }

  const themeId = profile.profile_theme_id?.trim();

  if (themeId) {
    return buildThemedProfileCardData(themeId, profile.display_name);
  }

  return null;
}
