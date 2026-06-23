import { cosplayerToSlug } from "@/lib/photos/cosplayer";
import type { ThemeId } from "./types";

/**
 * Cosplayer slug → Theme binding (Phase 0, additive).
 *
 * This is the intended/canonical mapping. It is NOT yet consumed by the live
 * profile resolution (collaborator/registry.ts still drives that, including the
 * temporary Abyssal-on-Lily preview swap). The migration will switch the
 * resolver over to these bindings in a later phase.
 */
export const COSPLAYER_THEME_BINDINGS: Record<string, ThemeId> = {
  "lily-cyber": "celestial-lily",
  "sayuri-lly": "spirit-blossom",
  "abyssal-tide": "abyssal-tide"
};

export function getThemeIdForCosplayerSlug(slug: string): ThemeId | null {
  return COSPLAYER_THEME_BINDINGS[cosplayerToSlug(slug)] ?? null;
}
