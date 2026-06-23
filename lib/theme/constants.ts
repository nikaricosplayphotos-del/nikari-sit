/**
 * Backward-compatible theme constants.
 *
 * The registry in `themes.ts` is the source of truth. These aliases are kept
 * so existing imports (`NIKARI_THEME_DARK`, `NIKARI_THEME_STORAGE_KEY`, …)
 * keep working after the multi-theme migration.
 */

import {
  DEFAULT_THEME_ID,
  THEME_STORAGE_KEY,
  isValidThemeId,
  type ThemeId,
} from "@/lib/theme/themes";

export const NIKARI_THEME_DARK = "nikari-classic" as const;
export const NIKARI_THEME_LIGHT = "nikari-light" as const;

/** @deprecated Themes are now arbitrary registry ids — use `ThemeId`. */
export type NikariTheme = ThemeId;

export const NIKARI_THEME_STORAGE_KEY = THEME_STORAGE_KEY;
export const NIKARI_DEFAULT_THEME = DEFAULT_THEME_ID;

/** @deprecated Use `isValidThemeId` from `@/lib/theme/themes`. */
export function isNikariTheme(value: string | null | undefined): value is ThemeId {
  return isValidThemeId(value);
}
