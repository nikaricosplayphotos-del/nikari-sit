import { canAccessCosplayManager } from "@/lib/cosplay/access";
import { COSPLAY_OWNER_SLUG } from "@/lib/cosplay/constants";
import { getCurrentProfile } from "@/services/authService";

export async function getCosplayAccessState() {
  const profile = await getCurrentProfile();
  const canAccess = canAccessCosplayManager(profile);

  return {
    canAccess,
    profile,
    cosplayBasePath: `/cosplayer/${COSPLAY_OWNER_SLUG}/cosplay`
  };
}
