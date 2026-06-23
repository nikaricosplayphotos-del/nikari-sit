import type { EffectLabCategory } from "./types";

export const EFFECT_LAB_CATEGORIES: Record<
  EffectLabCategory,
  { label: string; emoji: string; accent: string }
> = {
  organic: { label: "Organic", emoji: "🌿", accent: "#86efac" },
  "spirit-blossom": { label: "Spirit Blossom", emoji: "🌺", accent: "#fb7185" },
  "abyssal-tide": { label: "Abyssal Tide", emoji: "🌊", accent: "#22d3ee" },
  "collaborator-borders": { label: "Collaborator Borders", emoji: "🏅", accent: "#fbbf24" }
};

export const EFFECT_LAB_CATEGORY_ORDER: EffectLabCategory[] = [
  "organic",
  "spirit-blossom",
  "abyssal-tide",
  "collaborator-borders"
];

const FALLBACK_CATEGORY_META = EFFECT_LAB_CATEGORIES.organic;

export function getEffectLabCategoryMeta(category: string | undefined | null) {
  if (!category) {
    return FALLBACK_CATEGORY_META;
  }

  return EFFECT_LAB_CATEGORIES[category as EffectLabCategory] ?? FALLBACK_CATEGORY_META;
}

export function normalizeEffectLabCategory(category: string | undefined | null): EffectLabCategory {
  if (category && category in EFFECT_LAB_CATEGORIES) {
    return category as EffectLabCategory;
  }

  return "organic";
}

