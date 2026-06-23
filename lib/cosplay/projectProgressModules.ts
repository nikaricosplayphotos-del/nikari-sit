import type { CosplayProjectBundle } from "@/lib/cosplay/types";
import {
  getActiveConstructionSectionStats,
  type ConstructionProgressSectionId
} from "@/lib/cosplay/constructionProgress";

export type CosplayProgressModuleId = ConstructionProgressSectionId;

export type ProgressContribution = {
  id: CosplayProgressModuleId;
  label: string;
  detail: string;
  modulePercent: number;
  /** Peso máximo que este módulo pode adicionar ao progresso total (0–100). */
  weight: number;
  /** Pontos efetivamente ganhos no progresso total. */
  earned: number;
  active: boolean;
};

export type ProgressBreakdown = {
  total: number;
  contributions: ProgressContribution[];
};

export function getProgressBreakdown(bundle: CosplayProjectBundle): ProgressBreakdown {
  const activeSections = getActiveConstructionSectionStats(bundle);
  const equalWeight = activeSections.length > 0 ? 100 / activeSections.length : 0;

  const contributions: ProgressContribution[] = activeSections.map((section) => {
    const weight = Math.round(equalWeight);
    const earned = Math.round((weight * section.modulePercent) / 100);

    return {
      id: section.id,
      label: section.label,
      detail: section.detail,
      modulePercent: section.modulePercent,
      weight,
      earned,
      active: true
    };
  });

  const total = Math.min(100, contributions.reduce((sum, item) => sum + item.earned, 0));

  return { total, contributions };
}

/** @deprecated Use getProgressBreakdown().total */
export function calculateModularProjectProgress(bundle: CosplayProjectBundle): number {
  return getProgressBreakdown(bundle).total;
}

export function getProjectProgressSnapshots(bundle: CosplayProjectBundle) {
  const breakdown = getProgressBreakdown(bundle);
  return breakdown.contributions.map((item) => ({
    id: item.id,
    label: item.label,
    weight: item.weight,
    enabled: item.active,
    percent: item.active ? item.modulePercent : null
  }));
}
