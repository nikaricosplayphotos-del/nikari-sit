import type { ConstructionProgressSectionId } from "@/lib/cosplay/constructionProgress";
import { CONSTRUCTION_PROGRESS_SECTIONS } from "@/lib/cosplay/constructionProgress";
import { getActiveConstructionSectionStats } from "@/lib/cosplay/constructionProgress";
import type { CosplayProjectBundle } from "@/lib/cosplay/types";

export type CosplayProjectConstructionMetric = {
  id: ConstructionProgressSectionId;
  done: number;
  total: number;
};

type SectionAccumulator = {
  done: number;
  total: number;
};

function emptySections(): Record<ConstructionProgressSectionId, SectionAccumulator> {
  return {
    materiais: { done: 0, total: 0 },
    tecidos: { done: 0, total: 0 },
    peruca: { done: 0, total: 0 },
    maquiagem: { done: 0, total: 0 }
  };
}

export function buildConstructionMetricsByProject(
  rows: {
    projectId: string;
    materiaisDone: number;
    materiaisTotal: number;
    tecidosDone: number;
    tecidosTotal: number;
    perucaDone: number;
    perucaTotal: number;
    maquiagemTotal: number;
  }[]
): Map<string, CosplayProjectConstructionMetric[]> {
  const map = new Map<string, CosplayProjectConstructionMetric[]>();

  for (const row of rows) {
    const sections = emptySections();
    sections.materiais = { done: row.materiaisDone, total: row.materiaisTotal };
    sections.tecidos = { done: row.tecidosDone, total: row.tecidosTotal };
    sections.peruca = { done: row.perucaDone, total: row.perucaTotal };
    sections.maquiagem = { done: row.maquiagemTotal, total: row.maquiagemTotal };

    const metrics = CONSTRUCTION_PROGRESS_SECTIONS.map((section) => ({
      id: section.id,
      done: sections[section.id].done,
      total: sections[section.id].total
    })).filter((metric) => metric.total > 0);

    map.set(row.projectId, metrics);
  }

  return map;
}

export function aggregateConstructionRows(
  projectIds: string[],
  materials: { project_id: string; purchased: boolean | null }[],
  stlFiles: { project_id: string; status: string | null }[],
  fabrics: { project_id: string; purchased: boolean | null; quantity_purchased: number | null }[],
  wigItems: { project_id: string; purchased: boolean | null }[],
  makeupImages: { project_id: string }[]
) {
  const acc = new Map(
    projectIds.map((id) => [
      id,
      {
        projectId: id,
        materiaisDone: 0,
        materiaisTotal: 0,
        tecidosDone: 0,
        tecidosTotal: 0,
        perucaDone: 0,
        perucaTotal: 0,
        maquiagemTotal: 0
      }
    ])
  );

  for (const item of materials) {
    const row = acc.get(item.project_id);
    if (!row) continue;
    row.materiaisTotal += 1;
    if (item.purchased) row.materiaisDone += 1;
  }

  for (const file of stlFiles) {
    const row = acc.get(file.project_id);
    if (!row) continue;
    row.materiaisTotal += 1;
    if (file.status === "finalizado") row.materiaisDone += 1;
  }

  for (const fabric of fabrics) {
    const row = acc.get(fabric.project_id);
    if (!row) continue;
    row.tecidosTotal += 1;
    if (fabric.purchased || (fabric.quantity_purchased ?? 0) > 0) row.tecidosDone += 1;
  }

  for (const item of wigItems) {
    const row = acc.get(item.project_id);
    if (!row) continue;
    row.perucaTotal += 1;
    if (item.purchased) row.perucaDone += 1;
  }

  for (const item of makeupImages) {
    const row = acc.get(item.project_id);
    if (!row) continue;
    row.maquiagemTotal += 1;
  }

  return buildConstructionMetricsByProject([...acc.values()]);
}

export function getConstructionMetricsFromBundle(bundle: CosplayProjectBundle): CosplayProjectConstructionMetric[] {
  return getActiveConstructionSectionStats(bundle).map((section) => ({
    id: section.id,
    done: section.done,
    total: section.total
  }));
}
