import type { CosplayProjectBundle } from "@/lib/cosplay/types";

export type ConstructionBudget = {
  planned: number;
  spent: number;
  usedRatio: number;
};

function fabricValue(fabric: CosplayProjectBundle["fabrics"][number]) {
  return Number(fabric.value ?? fabric.price_per_meter ?? 0);
}

export function getConstructionBudget(bundle: CosplayProjectBundle): ConstructionBudget {
  const materialPlanned = bundle.materials.reduce((sum, item) => sum + Number(item.value ?? 0), 0);
  const materialSpent = bundle.materials
    .filter((item) => item.purchased)
    .reduce((sum, item) => sum + Number(item.value ?? 0), 0);

  const stlPlanned = bundle.stlFiles.reduce((sum, item) => sum + Number(item.file_value ?? 0), 0);
  const stlSpent = bundle.stlFiles
    .filter((item) => item.purchased)
    .reduce((sum, item) => sum + Number(item.file_value ?? 0), 0);

  const fabricPlanned = bundle.fabrics.reduce((sum, item) => sum + fabricValue(item), 0);
  const fabricSpent = bundle.fabrics
    .filter((item) => item.purchased)
    .reduce((sum, item) => sum + fabricValue(item), 0);

  const wigPlanned = bundle.wigItems.reduce((sum, item) => sum + Number(item.value ?? 0), 0);
  const wigSpent = bundle.wigItems
    .filter((item) => item.purchased)
    .reduce((sum, item) => sum + Number(item.value ?? 0), 0);

  const planned = materialPlanned + stlPlanned + fabricPlanned + wigPlanned;
  const spent = materialSpent + stlSpent + fabricSpent + wigSpent;

  return {
    planned,
    spent,
    usedRatio: planned > 0 ? Math.min(spent / planned, 1) : 0
  };
}
