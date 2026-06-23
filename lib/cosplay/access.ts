import type { Profile } from "@/lib/types";
import { COSPLAY_OWNER_SLUG } from "./constants";

export function isCosplayOwnerSlug(slug: string) {
  return slug.trim().toLowerCase() === COSPLAY_OWNER_SLUG;
}

/** Apenas sayuri_lly (via linked_cosplayer_slug) ou administradores. */
export function canAccessCosplayManager(
  profile: Pick<Profile, "role" | "status" | "linked_cosplayer_slug"> | null
) {
  if (!profile) {
    return false;
  }

  if (profile.role === "admin") {
    return true;
  }

  if (profile.status !== "active") {
    return false;
  }

  return profile.linked_cosplayer_slug?.trim().toLowerCase() === COSPLAY_OWNER_SLUG;
}

export function assertCosplayRouteSlug(slug: string) {
  if (!isCosplayOwnerSlug(slug)) {
    return false;
  }

  return true;
}
