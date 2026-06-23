import { normalizeCosplayerInput } from "@/lib/photos/cosplayer";
import { getCosplayerProfile } from "@/services/cosplayerProfileService";
import { getPhotosByCosplayerSlug } from "@/services/photoService";
import { isCollaboratorCosplayerSlug, getCollaboratorThemeId } from "@/services/collaboratorCosplayerService";
import type { CosplayerProfile } from "@/lib/types";
import type { ThemeId } from "@/lib/themes/types";

export type LinkedCosplayerCardData = {
  slug: string;
  cosplayer: string;
  isCollaborator: boolean;
  themeId: ThemeId | null;
  profile: Pick<CosplayerProfile, "display_name" | "external_url"> | null;
};

export async function getLinkedCosplayerCardData(slug: string): Promise<LinkedCosplayerCardData | null> {
  const normalizedSlug = slug.trim().toLowerCase();

  if (!normalizedSlug) {
    return null;
  }

  const photos = await getPhotosByCosplayerSlug(normalizedSlug);

  if (!photos.length) {
    return null;
  }

  const [profile, isCollaborator, themeId] = await Promise.all([
    getCosplayerProfile(normalizedSlug).catch(() => null),
    isCollaboratorCosplayerSlug(normalizedSlug).catch(() => false),
    getCollaboratorThemeId(normalizedSlug).catch(() => null)
  ]);

  return {
    slug: normalizedSlug,
    cosplayer: normalizeCosplayerInput(photos[0].cosplayer),
    isCollaborator,
    themeId: (themeId as ThemeId | null) ?? null,
    profile
  };
}
