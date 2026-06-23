import type { CosplayReference, CosplayReferenceCategory } from "@/lib/cosplay/types";

export const COSPLAY_REFERENCE_LIMIT = 30;

export const DEFAULT_REFERENCE_CATEGORY_NAMES = [
  "Roupa",
  "Peruca",
  "Maquiagem",
  "Sapatos",
  "Armas",
  "Props",
  "Acessórios",
  "Outros"
] as const;

export function getAllCategoryGroups(categories: CosplayReferenceCategory[], references: CosplayReference[]) {
  const sorted = [...categories].sort((a, b) => a.sort_order - b.sort_order);
  const outros = sorted.find((category) => category.name === "Outros");

  return sorted.map((category) => ({
    category,
    references: references.filter((reference) => {
      if (reference.category_id === category.id) return true;
      if (!reference.category_id && outros?.id === category.id) return true;
      return false;
    })
  }));
}

export function groupReferencesByCategory(
  references: CosplayReference[],
  categories: CosplayReferenceCategory[]
) {
  return getAllCategoryGroups(categories, references).filter((group) => group.references.length > 0);
}

export function getReferencePreviewSrc(reference: CosplayReference) {
  return reference.file_url || reference.url;
}
