import type { CSSProperties } from "react";
import type { EffectLabThemeTokens } from "./types";
import type { ThemeId } from "@/lib/themes/types";
import { getDefaultThemeForThemeId } from "./themeSchemas";

const CSS_VAR_PREFIX: Record<string, string> = {
  "celestial-lily": "--ol",
  "spirit-blossom": "--sb",
  "abyssal-tide": "--at",
  "collaborator-legend": "--cl"
};

export function themeTokensToCssStyle(
  themeId: ThemeId,
  tokens?: EffectLabThemeTokens | null
): CSSProperties {
  const prefix = CSS_VAR_PREFIX[themeId];
  if (!prefix) {
    return {};
  }

  const merged = { ...getDefaultThemeForThemeId(themeId), ...(tokens ?? {}) };
  const style: Record<string, string> = {};

  for (const [key, value] of Object.entries(merged)) {
    const kebab = key.replace(/([A-Z])/g, "-$1").toLowerCase();
    style[`${prefix}-${kebab}`] = value;
  }

  if (themeId === "collaborator-legend") {
    style["--cl-gold"] = merged.goldPrimary ?? "";
    style["--cl-gold-soft"] = merged.goldSoft ?? "";
    style["--cl-glow"] = merged.goldGlow ?? "";
    style["--cl-accent"] = merged.goldAccent ?? "";
  }

  return style as CSSProperties;
}

export function applyThemeTokensToElement(
  element: HTMLElement,
  themeId: ThemeId,
  tokens?: EffectLabThemeTokens | null
) {
  const style = themeTokensToCssStyle(themeId, tokens);

  for (const [key, value] of Object.entries(style)) {
    element.style.setProperty(key, value);
  }
}
