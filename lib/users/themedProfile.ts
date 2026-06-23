import { getAssignableThemeMeta, isAssignableThemeId } from "@/lib/themes/catalog";
import type { ThemeId } from "@/lib/themes/types";
import type { LinkedCosplayerCardData } from "@/lib/users/linkedCosplayer";

export function buildThemedProfileCardData(
  themeId: string,
  displayName: string | null | undefined
): LinkedCosplayerCardData | null {
  if (!isAssignableThemeId(themeId)) {
    return null;
  }

  const theme = getAssignableThemeMeta(themeId);
  const label = displayName?.trim() || "NIKARI";

  return {
    slug: theme?.id ?? themeId,
    cosplayer: label,
    isCollaborator: true,
    themeId: themeId as ThemeId,
    profile: {
      display_name: label,
      external_url: null
    }
  };
}
