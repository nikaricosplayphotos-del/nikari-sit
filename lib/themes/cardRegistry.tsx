import type { ComponentType } from "react";
import type { CollaboratorProfileHeaderProps } from "@/collaborator/shared/types";
import { LilyCyberProfileHeaderCard } from "@/collaborator/cosplayers/lily_cyber";
import { SayuriLlyProfileHeaderCard } from "@/collaborator/cosplayers/sayuri_lly";
import { AbyssalTideProfileHeaderCard } from "@/collaborator/cosplayers/abyssal_tide";
import type { ThemeId } from "./types";

/**
 * Theme → profile Card resolution (lightweight).
 *
 * Intentionally imports ONLY the full-theme card components — not the frame
 * renderers, collaborator borders, thumbnails or Effect Lab CSS — so the public
 * cosplayer profile bundle stays lean. The full studio registry
 * (`lib/themes/registry.tsx`) is reserved for admin/studio surfaces.
 */
const THEME_CARDS: Record<ThemeId, ComponentType<CollaboratorProfileHeaderProps>> = {
  "celestial-lily": LilyCyberProfileHeaderCard,
  "spirit-blossom": SayuriLlyProfileHeaderCard,
  "abyssal-tide": AbyssalTideProfileHeaderCard
};

export function resolveThemeCard(
  themeId: string | null | undefined
): ComponentType<CollaboratorProfileHeaderProps> | null {
  if (!themeId) {
    return null;
  }

  return THEME_CARDS[themeId] ?? null;
}
