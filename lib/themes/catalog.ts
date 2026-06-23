import type { ThemeId } from "./types";

/**
 * Server-safe theme catalog (no React component imports).
 *
 * Used by services / API routes to validate theme assignment and by the admin
 * UI to render the picker, without pulling the full studio component graph
 * (cards, frames, lab CSS) into those bundles.
 *
 * Only `full` themes are assignable to collaborators (they own a profile Card).
 */
export type AssignableThemeMeta = {
  id: ThemeId;
  name: string;
  emoji: string;
  accent: string;
};

export const ASSIGNABLE_THEMES: AssignableThemeMeta[] = [
  { id: "celestial-lily", name: "Celestial Lily", emoji: "🌿", accent: "#86efac" },
  { id: "spirit-blossom", name: "Spirit Blossom", emoji: "🌺", accent: "#fb7185" },
  { id: "abyssal-tide", name: "Abyssal Tide", emoji: "🌊", accent: "#22d3ee" }
];

const ASSIGNABLE_THEME_IDS = new Set(ASSIGNABLE_THEMES.map((theme) => theme.id));

export function isAssignableThemeId(value: unknown): value is ThemeId {
  return typeof value === "string" && ASSIGNABLE_THEME_IDS.has(value);
}

export function getAssignableThemeMeta(id: string | null | undefined): AssignableThemeMeta | null {
  if (!id) {
    return null;
  }

  return ASSIGNABLE_THEMES.find((theme) => theme.id === id) ?? null;
}
