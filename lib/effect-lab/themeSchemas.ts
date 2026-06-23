import type { EffectLabRendererId, EffectLabThemeField, EffectLabThemeTokens } from "./types";
import type { ThemeId } from "@/lib/themes/types";

export const PRESET_TO_THEME_ID: Record<EffectLabRendererId, ThemeId> = {
  "organic-lily-frame": "celestial-lily",
  "spirit-blossom-frame": "spirit-blossom",
  "abyssal-tide": "abyssal-tide",
  "collaborator-legend": "collaborator-legend"
};

export const PUBLISHABLE_THEME_IDS = Object.values(PRESET_TO_THEME_ID);

const color = (id: string, label: string): EffectLabThemeField => ({ id, label, type: "color" });

export const CELESTIAL_LILY_THEME_FIELDS: EffectLabThemeField[] = [
  color("stemPrimary", "Caule / folha"),
  color("stemSecondary", "Caule secundário"),
  color("petalPrimary", "Pétala principal"),
  color("petalLight", "Pétala clara"),
  color("petalStroke", "Contorno pétala"),
  color("centerGold", "Centro dourado"),
  color("ambientGlow", "Brilho ambiente"),
  color("mistTint", "Névoa"),
  color("vignette", "Vinheta")
];

export const CELESTIAL_LILY_DEFAULT_THEME: EffectLabThemeTokens = {
  stemPrimary: "#4ade80",
  stemSecondary: "#22c55e",
  petalPrimary: "#7dd3fc",
  petalLight: "#f0f9ff",
  petalStroke: "#38bdf8",
  centerGold: "#fde68a",
  ambientGlow: "rgba(134, 239, 172, 0.22)",
  mistTint: "rgba(186, 230, 253, 0.14)",
  vignette: "rgba(8, 9, 12, 0.55)"
};

export const SPIRIT_BLOSSOM_THEME_FIELDS: EffectLabThemeField[] = [
  color("petalPink", "Pétala sakura"),
  color("petalDeep", "Pétala profunda"),
  color("glowRose", "Brilho rosado"),
  color("mistPink", "Névoa"),
  color("cornerAccent", "Cantos florais"),
  color("vignette", "Vinheta")
];

export const SPIRIT_BLOSSOM_DEFAULT_THEME: EffectLabThemeTokens = {
  petalPink: "#fbcfe8",
  petalDeep: "#f472b6",
  glowRose: "rgba(251, 207, 232, 0.14)",
  mistPink: "rgba(244, 114, 182, 0.1)",
  cornerAccent: "#fda4af",
  vignette: "rgba(18, 15, 20, 0.5)"
};

export const ABYSSAL_TIDE_THEME_FIELDS: EffectLabThemeField[] = [
  color("depthBlue", "Profundidade"),
  color("biolumCyan", "Bioluminescência"),
  color("causticLight", "Cáusticas"),
  color("currentTeal", "Correntes"),
  color("coralAccent", "Coral / moldura"),
  color("plankton", "Plâncton")
];

export const ABYSSAL_TIDE_DEFAULT_THEME: EffectLabThemeTokens = {
  depthBlue: "#0c1929",
  biolumCyan: "#22d3ee",
  causticLight: "rgba(34, 211, 238, 0.18)",
  currentTeal: "rgba(20, 184, 166, 0.35)",
  coralAccent: "#2dd4bf",
  plankton: "rgba(125, 211, 252, 0.55)"
};

export const COLLABORATOR_LEGEND_THEME_FIELDS: EffectLabThemeField[] = [
  color("goldPrimary", "Dourado principal"),
  color("goldSoft", "Dourado suave"),
  color("goldGlow", "Brilho"),
  color("goldAccent", "Destaque"),
  color("background", "Fundo")
];

export const COLLABORATOR_LEGEND_DEFAULT_THEME: EffectLabThemeTokens = {
  goldPrimary: "rgba(241, 216, 150, 0.92)",
  goldSoft: "rgba(241, 216, 150, 0.4)",
  goldGlow: "rgba(236, 200, 130, 0.55)",
  goldAccent: "#fff3cf",
  background: "#0b0a09"
};

const THEME_FIELDS_BY_RENDERER: Record<EffectLabRendererId, EffectLabThemeField[]> = {
  "organic-lily-frame": CELESTIAL_LILY_THEME_FIELDS,
  "spirit-blossom-frame": SPIRIT_BLOSSOM_THEME_FIELDS,
  "abyssal-tide": ABYSSAL_TIDE_THEME_FIELDS,
  "collaborator-legend": COLLABORATOR_LEGEND_THEME_FIELDS
};

const DEFAULT_THEME_BY_RENDERER: Record<EffectLabRendererId, EffectLabThemeTokens> = {
  "organic-lily-frame": CELESTIAL_LILY_DEFAULT_THEME,
  "spirit-blossom-frame": SPIRIT_BLOSSOM_DEFAULT_THEME,
  "abyssal-tide": ABYSSAL_TIDE_DEFAULT_THEME,
  "collaborator-legend": COLLABORATOR_LEGEND_DEFAULT_THEME
};

export function getThemeFieldsForRenderer(rendererId: EffectLabRendererId) {
  return THEME_FIELDS_BY_RENDERER[rendererId] ?? [];
}

export function getDefaultThemeForRenderer(rendererId: EffectLabRendererId) {
  return { ...DEFAULT_THEME_BY_RENDERER[rendererId] };
}

export function getDefaultThemeForThemeId(themeId: ThemeId) {
  const entry = Object.entries(PRESET_TO_THEME_ID).find(([, id]) => id === themeId);
  if (!entry) {
    return {};
  }

  return getDefaultThemeForRenderer(entry[0] as EffectLabRendererId);
}

export function getThemeFieldsForThemeId(themeId: ThemeId) {
  const entry = Object.entries(PRESET_TO_THEME_ID).find(([, id]) => id === themeId);
  if (!entry) {
    return [];
  }

  return getThemeFieldsForRenderer(entry[0] as EffectLabRendererId);
}

export function mergeThemeTokens(
  rendererId: EffectLabRendererId,
  patch?: Partial<EffectLabThemeTokens> | null
): EffectLabThemeTokens {
  return {
    ...getDefaultThemeForRenderer(rendererId),
    ...(patch ?? {})
  } as EffectLabThemeTokens;
}

export function themeIdFromRendererId(rendererId: EffectLabRendererId): ThemeId | null {
  return PRESET_TO_THEME_ID[rendererId] ?? null;
}

export function rendererIdFromThemeId(themeId: ThemeId): EffectLabRendererId | null {
  const entry = Object.entries(PRESET_TO_THEME_ID).find(([, id]) => id === themeId);
  return entry ? (entry[0] as EffectLabRendererId) : null;
}
