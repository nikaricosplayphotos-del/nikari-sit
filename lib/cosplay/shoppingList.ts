import type { CosplayFabric, CosplayFinanceEntry, CosplayMaterial } from "./types";

export type ShoppingListItem = {
  id: string;
  source: "material" | "fabric";
  name: string;
  detail: string;
  estimatedValue: number;
  purchased: boolean;
};

const PURCHASE_CATEGORY_KEYWORDS = [
  "material",
  "materiais",
  "tecido",
  "compra",
  "eva",
  "worbla",
  "impress",
  "3d",
  "acess"
];

export function sumPurchaseFinanceSpent(finances: CosplayFinanceEntry[]) {
  return finances
    .filter((entry) =>
      PURCHASE_CATEGORY_KEYWORDS.some((keyword) => entry.category.trim().toLowerCase().includes(keyword))
    )
    .reduce((sum, entry) => sum + Number(entry.spent_value ?? 0), 0);
}

export function buildShoppingList(materials: CosplayMaterial[], fabrics: CosplayFabric[]): ShoppingListItem[] {
  const items: ShoppingListItem[] = [];

  for (const material of materials) {
    if (material.purchased) {
      continue;
    }

    items.push({
      id: `material-${material.id}`,
      source: "material",
      name: material.name,
      detail: material.category,
      estimatedValue: material.value ?? 0,
      purchased: false
    });
  }

  for (const fabric of fabrics) {
    const needed = fabric.quantity_needed ?? 0;
    const purchased = fabric.quantity_purchased ?? 0;

    if (purchased >= needed && needed > 0) {
      continue;
    }

    const missingMeters = Math.max(needed - purchased, needed > 0 ? needed - purchased : 1);
    const estimatedValue = (fabric.price_per_meter ?? 0) * missingMeters;

    items.push({
      id: `fabric-${fabric.id}`,
      source: "fabric",
      name: fabric.fabric_name,
      detail: fabric.color ? `Cor: ${fabric.color}` : "Tecido",
      estimatedValue,
      purchased: purchased >= needed && needed > 0
    });
  }

  return items;
}

export function summarizeShoppingList(items: ShoppingListItem[], purchaseSpent: number) {
  const estimated = items.reduce((sum, item) => sum + item.estimatedValue, 0);
  const remaining = Math.max(estimated - purchaseSpent, 0);

  return {
    estimated,
    spent: purchaseSpent,
    remaining,
    pendingCount: items.length
  };
}
