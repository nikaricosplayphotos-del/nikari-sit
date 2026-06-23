import { COSPLAY_PROJECT_STATUS_LABELS } from "@/lib/cosplay/constants";
import { resolveProjectStatus } from "@/lib/cosplay/projectIdentity";
import { getAllCategoryGroups } from "@/lib/cosplay/referenceCategories";
import { getFirstReferenceCoverUrl } from "@/lib/cosplay/referenceCover";
import { formatRelativeTime } from "@/lib/cosplay/projectSummary";
import { getConstructionBudget } from "@/lib/cosplay/constructionBudget";
import { getComparisonImages } from "@/lib/cosplay/visualComparison";
import type { CosplayProjectBundle } from "@/lib/cosplay/types";

export type DashboardNextAction = {
  title: string;
  subtitle: string;
  tab: "construcao" | "referencias" | "tarefas";
  constructionSection?: "materiais" | "compras" | "peruca" | "maquiagem";
};

export type DashboardInsights = {
  nextAction: DashboardNextAction;
  construction: {
    total: number;
    purchased: number;
    pending: number;
  };
  references: {
    total: number;
    byCategory: { name: string; count: number }[];
  };
  competition: null;
  budget: {
    planned: number;
    spent: number;
    usedRatio: number;
  };
  status: {
    phaseLabel: string;
    lastUpdatedLabel: string;
    daysSinceActivity: number | null;
    staleMessage: string | null;
  };
  visualEvolution: {
    referenceUrl: string | null;
    latestUrl: string | null;
    latestLabel: string;
    mode: "comparison" | "reference-only" | "empty";
  };
};

export const PRODUCTION_PHASE_STATUSES = ["planejamento", "iniciado"] as const;

export type ProductionPhaseStatus = (typeof PRODUCTION_PHASE_STATUSES)[number];

export function getPhaseIndex(status: string): number {
  const resolved = resolveProjectStatus(status);
  if (resolved === "finalizado") return PRODUCTION_PHASE_STATUSES.length;
  const index = PRODUCTION_PHASE_STATUSES.indexOf(resolved);
  return index >= 0 ? index : 0;
}

function getLatestActivityTimestamp(bundle: CosplayProjectBundle): string | null {
  const timestamps = [
    bundle.project.updated_at,
    ...bundle.references.map((item) => item.created_at),
    ...bundle.materials.map((item) => item.created_at),
    ...bundle.notes.map((item) => item.updated_at ?? item.created_at),
    ...bundle.visualComparisons.map((item) => item.updated_at ?? item.created_at),
    bundle.competition?.updated_at
  ].filter(Boolean) as string[];

  if (!timestamps.length) return bundle.project.created_at;
  return timestamps.sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0] ?? null;
}

function getDaysSince(iso: string | null) {
  if (!iso) return null;
  const diff = Date.now() - new Date(iso).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

function resolveNextAction(bundle: CosplayProjectBundle): DashboardNextAction {
  const pendingMaterial = bundle.materials.find((item) => !item.purchased);
  if (pendingMaterial) {
    return {
      title: `Comprar ${pendingMaterial.name}`,
      subtitle: "Material pendente na construção",
      tab: "construcao",
      constructionSection: "materiais"
    };
  }

  const pendingWig = bundle.wigItems.find((item) => !item.purchased);
  if (pendingWig) {
    return {
      title: `Comprar peruca em ${pendingWig.shop_name}`,
      subtitle: "Item pendente na construção",
      tab: "construcao",
      constructionSection: "peruca"
    };
  }

  const pendingTask = bundle.tasks.find((task) => task.board_column !== "concluido");
  if (pendingTask) {
    return {
      title: pendingTask.title,
      subtitle: "Próxima tarefa no quadro",
      tab: "tarefas"
    };
  }

  const constructionChecklistItem = bundle.notes
    .filter((note) => note.title.startsWith("__nikari_construcao__"))
    .flatMap((note) => note.checklist ?? [])
    .find((item) => !item.done);
  if (constructionChecklistItem) {
    return {
      title: constructionChecklistItem.text,
      subtitle: "Etapa pendente na construção",
      tab: "construcao",
      constructionSection: "maquiagem"
    };
  }

  const checklistItem = bundle.notes
    .filter((note) => !note.title.startsWith("__nikari_construcao__"))
    .flatMap((note) => note.checklist ?? [])
    .find((item) => !item.done);
  if (checklistItem) {
    return {
      title: checklistItem.text,
      subtitle: "Item pendente no checklist",
      tab: "tarefas"
    };
  }

  if (bundle.references.length < 5) {
    return {
      title: "Adicionar referências visuais",
      subtitle: "Estude o personagem antes de construir",
      tab: "referencias"
    };
  }

  return {
    title: "Continuar construção",
    subtitle: "Registre materiais ou avance nas tarefas",
    tab: "construcao",
    constructionSection: "materiais"
  };
}

function resolveVisualEvolution(bundle: CosplayProjectBundle): DashboardInsights["visualEvolution"] {
  const referenceUrl = getFirstReferenceCoverUrl(bundle.references);

  const latestComparison = [...bundle.visualComparisons].sort(
    (a, b) => new Date(b.updated_at ?? b.created_at).getTime() - new Date(a.updated_at ?? a.created_at).getTime()
  )[0];

  if (latestComparison) {
    const images = getComparisonImages(latestComparison);
    const latestUrl = images[images.length - 1]?.url ?? latestComparison.comparison_image_url ?? latestComparison.original_image_url;
    return {
      referenceUrl,
      latestUrl: latestUrl ?? referenceUrl,
      latestLabel: latestComparison.name?.trim() || "Última comparação",
      mode: referenceUrl && latestUrl ? "comparison" : "reference-only"
    };
  }

  const clothingPreview = bundle.clothingOptions.find((item) => item.preview_image_url)?.preview_image_url ?? null;

  return {
    referenceUrl,
    latestUrl: clothingPreview ?? referenceUrl,
    latestLabel: clothingPreview ? "Preview de compra" : "Referência principal",
    mode: referenceUrl ? "reference-only" : "empty"
  };
}

export function getDashboardInsights(bundle: CosplayProjectBundle): DashboardInsights {
  const purchased = bundle.materials.filter((item) => item.purchased).length;
  const totalMaterials = bundle.materials.length;
  const groups = getAllCategoryGroups(bundle.referenceCategories, bundle.references)
    .filter((group) => group.references.length > 0)
    .map((group) => ({ name: group.category.name, count: group.references.length }));

  const constructionBudget = getConstructionBudget(bundle);

  const lastActivity = getLatestActivityTimestamp(bundle);
  const daysSince = getDaysSince(lastActivity);

  return {
    nextAction: resolveNextAction(bundle),
    construction: {
      total: totalMaterials,
      purchased,
      pending: Math.max(totalMaterials - purchased, 0)
    },
    references: {
      total: bundle.references.length,
      byCategory: groups.slice(0, 4)
    },
    competition: null,
    budget: {
      planned: constructionBudget.planned,
      spent: constructionBudget.spent,
      usedRatio: constructionBudget.usedRatio
    },
    status: {
      phaseLabel: COSPLAY_PROJECT_STATUS_LABELS[resolveProjectStatus(bundle.project.status)],
      lastUpdatedLabel: formatRelativeTime(lastActivity),
      daysSinceActivity: daysSince,
      staleMessage:
        daysSince != null && daysSince >= 3
          ? `Projeto sem atualização há ${daysSince} dia${daysSince === 1 ? "" : "s"}`
          : null
    },
    visualEvolution: resolveVisualEvolution(bundle)
  };
}

export function getProductionPhaseLabel(status: string) {
  return COSPLAY_PROJECT_STATUS_LABELS[resolveProjectStatus(status)];
}
