import { buildShoppingList, summarizeShoppingList, sumPurchaseFinanceSpent } from "@/lib/cosplay/shoppingList";
import { getProgressBreakdown } from "@/lib/cosplay/projectProgressModules";
import { getFirstReferenceCoverUrl } from "@/lib/cosplay/referenceCover";
import { COMPARISON_IMAGES_META_ID, getComparisonImages } from "@/lib/cosplay/visualComparison";
import type { CosplayClothingOption, CosplayFabric, CosplayProjectBundle } from "@/lib/cosplay/types";

export type CosplaySummaryAlert = {
  id: string;
  message: string;
  severity: "warning" | "info";
  tab: CosplaySummaryTabTarget;
  constructionSection?: "materiais" | "tecidos" | "peruca" | "maquiagem" | "compras";
};

export type CosplaySummaryTabTarget =
  | "visao-geral"
  | "referencias"
  | "construcao"
  | "tarefas"
  | "competicao";

/** Abas que podem influenciar o progresso geral do projeto. */
export const COSPLAY_PROGRESS_CONTRIBUTOR_TABS = ["materiais", "cronograma", "notas"] as const;

export type CosplayProgressContributorTabId = (typeof COSPLAY_PROGRESS_CONTRIBUTOR_TABS)[number];

export const COSPLAY_PROGRESS_CONTRIBUTOR_LABELS: Record<CosplayProgressContributorTabId, string> = {
  materiais: "Materiais",
  cronograma: "Cronograma",
  notas: "Notas"
};

/** Retorna quais abas estão ativamente contando no progresso deste projeto. */
export function getActiveProgressContributors(bundle: CosplayProjectBundle): CosplayProgressContributorTabId[] {
  const contributors = new Set<CosplayProgressContributorTabId>();

  if (bundle.materials.length > 0) {
    contributors.add("materiais");
  }

  const purchaseTotal =
    bundle.materials.length +
    bundle.fabrics.filter((fabric) => (fabric.quantity_needed ?? 0) > 0).length +
    bundle.stlFiles.length;

  if (purchaseTotal > 0) {
    contributors.add("materiais");
  }

  if (bundle.stlFiles.length > 0) {
    contributors.add("materiais");
  }

  if (bundle.tasks.length > 0) {
    contributors.add("cronograma");
  }

  const checklistItems = bundle.notes.flatMap((note) => note.checklist ?? []);
  if (checklistItems.length > 0) {
    contributors.add("notas");
  }

  return COSPLAY_PROGRESS_CONTRIBUTOR_TABS.filter((id) => contributors.has(id));
}

export type CosplayProjectSummary = {
  progress: number;
  references: {
    total: number;
    images: number;
    links: number;
    lastUpdated: string | null;
    lastUpdatedLabel: string;
  };
  clothing: {
    total: number;
    bestOption: string | null;
    comparisons: number;
    observations: number;
  };
  visual: {
    images: number;
    markings: number;
    lastEdited: string | null;
    lastEditedLabel: string;
  };
  materials: {
    total: number;
    purchased: number;
    pending: number;
    progress: number;
  };
  fabrics: {
    total: number;
    selectedName: string | null;
    metersNeeded: number;
  };
  stl: {
    total: number;
    completed: number;
    pending: number;
  };
  shopping: {
    pendingCount: number;
    nextPurchase: string | null;
    estimatedTotal: number;
  };
  finance: {
    planned: number;
    spent: number;
    remaining: number;
    spentRatio: number;
  };
  competition: {
    eventName: string | null;
    daysRemaining: number | null;
    checklistDone: number;
    checklistTotal: number;
  };
  schedule: {
    completed: number;
    pending: number;
    critical: number;
  };
  notes: {
    total: number;
    lastEdited: string | null;
    lastEditedLabel: string;
  };
  coverImageUrl: string | null;
  alerts: CosplaySummaryAlert[];
};

function scoreClothingOption(option: CosplayClothingOption) {
  return option.quality_score ?? 0;
}

function getBestClothingOption(options: CosplayClothingOption[]) {
  if (!options.length) return null;
  return [...options].sort((a, b) => scoreClothingOption(b) - scoreClothingOption(a))[0];
}

function getSelectedFabric(fabrics: CosplayFabric[]) {
  if (!fabrics.length) return null;

  const purchased = fabrics.filter((fabric) => (fabric.quantity_purchased ?? 0) > 0);
  if (purchased.length) {
    return purchased.sort(
      (a, b) => (b.quantity_purchased ?? 0) - (a.quantity_purchased ?? 0)
    )[0];
  }

  return fabrics[0];
}

function countVisualImages(bundle: CosplayProjectBundle) {
  return bundle.visualComparisons.reduce((sum, comparison) => sum + getComparisonImages(comparison).length, 0);
}

function countVisualMarkings(bundle: CosplayProjectBundle) {
  return bundle.visualComparisons.reduce((sum, item) => {
    const drawable = (item.annotations ?? []).filter((stroke) => stroke.id !== COMPARISON_IMAGES_META_ID);
    return sum + drawable.length;
  }, 0);
}

function getLatestTimestamp(values: (string | null | undefined)[]) {
  const timestamps = values.filter(Boolean).map((value) => new Date(value!).getTime());
  if (!timestamps.length) return null;
  return new Date(Math.max(...timestamps)).toISOString();
}

export function formatRelativeTime(value: string | null | undefined) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  const diffMs = Date.now() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return "hoje";
  if (diffDays === 1) return "ontem";
  if (diffDays < 7) return `há ${diffDays} dias`;
  if (diffDays < 30) return `há ${Math.floor(diffDays / 7)} semana${Math.floor(diffDays / 7) === 1 ? "" : "s"}`;
  if (diffDays < 365) return `há ${Math.floor(diffDays / 30)} mês${Math.floor(diffDays / 30) === 1 ? "" : "es"}`;
  return `há ${Math.floor(diffDays / 365)} ano${Math.floor(diffDays / 365) === 1 ? "" : "s"}`;
}

export function calculateProjectProgress(bundle: CosplayProjectBundle): number {
  return getProgressBreakdown(bundle).total;
}

function getCompetitionDaysRemaining(bundle: CosplayProjectBundle) {
  const rawDate = bundle.competition?.event_date ?? bundle.project.competition_date;
  if (!rawDate) return null;

  const target = new Date(rawDate);
  if (Number.isNaN(target.getTime())) return null;

  return Math.ceil((target.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

function buildAlerts(bundle: CosplayProjectBundle, summary: Omit<CosplayProjectSummary, "alerts">): CosplaySummaryAlert[] {
  const alerts: CosplaySummaryAlert[] = [];

  for (const material of bundle.materials.filter((item) => !item.purchased).slice(0, 2)) {
    alerts.push({
      id: `material-${material.id}`,
      message: `Comprar ${material.name}`,
      severity: "warning",
      tab: "construcao",
      constructionSection: "materiais"
    });
  }

  for (const file of bundle.stlFiles.filter((item) => item.status !== "finalizado").slice(0, 2)) {
    alerts.push({
      id: `stl-${file.id}`,
      message: `Finalizar impressão: ${file.name}`,
      severity: "warning",
      tab: "construcao",
      constructionSection: "materiais"
    });
  }

  if (bundle.references.length === 0) {
    alerts.push({
      id: "references-empty",
      message: "Adicione referências visuais para começar o estudo",
      severity: "info",
      tab: "referencias"
    });
  }

  if (summary.competition.daysRemaining != null && summary.competition.daysRemaining <= 30) {
    alerts.push({
      id: "competition-deadline",
      message:
        summary.competition.daysRemaining <= 0
          ? "Competição hoje ou já passou"
          : `Competição em ${summary.competition.daysRemaining} dias`,
      severity: "warning",
      tab: "competicao"
    });
  }

  return alerts.slice(0, 6);
}

export function buildProjectSummary(bundle: CosplayProjectBundle): CosplayProjectSummary {
  const shoppingItems = buildShoppingList(bundle.materials, bundle.fabrics);
  const shoppingSummary = summarizeShoppingList(shoppingItems, sumPurchaseFinanceSpent(bundle.finances));
  const planned = bundle.finances.reduce((sum, entry) => sum + Number(entry.planned_value ?? 0), 0);
  const spent = bundle.finances.reduce((sum, entry) => sum + Number(entry.spent_value ?? 0), 0);
  const bestClothing = getBestClothingOption(bundle.clothingOptions);
  const selectedFabric = getSelectedFabric(bundle.fabrics);
  const referenceImages = bundle.references.filter((ref) => Boolean(ref.file_url)).length;
  const referenceLinks = bundle.references.filter((ref) => Boolean(ref.url) && !ref.file_url).length;
  const referenceUpdated = getLatestTimestamp(bundle.references.map((ref) => ref.created_at));
  const visualUpdated = getLatestTimestamp(bundle.visualComparisons.map((item) => item.updated_at));
  const notesUpdated = getLatestTimestamp(bundle.notes.map((note) => note.updated_at));
  const checklistItems = bundle.notes.flatMap((note) => note.checklist ?? []);
  const competitionDays = getCompetitionDaysRemaining(bundle);
  const pendingTasks = bundle.tasks.filter((task) => task.board_column !== "concluido");
  const criticalTasks = pendingTasks.filter(
    (task) => task.priority === "urgente" || task.priority === "alta"
  );
  const materialsPurchased = bundle.materials.filter((item) => item.purchased).length;
  const stlCompleted = bundle.stlFiles.filter((file) => file.status === "finalizado").length;
  const coverImageUrl =
    getFirstReferenceCoverUrl(bundle.references) ??
    bundle.visualComparisons.find((item) => item.original_image_url)?.original_image_url ??
    null;

  const partialSummary = {
    progress: calculateProjectProgress(bundle),
    references: {
      total: bundle.references.length,
      images: referenceImages,
      links: referenceLinks,
      lastUpdated: referenceUpdated,
      lastUpdatedLabel: formatRelativeTime(referenceUpdated)
    },
    clothing: {
      total: bundle.clothingOptions.length,
      bestOption: bestClothing?.shop_name ?? null,
      comparisons: bundle.clothingOptions.length,
      observations:
        bundle.clothingOptions.filter((item) => item.notes?.trim()).length +
        countVisualMarkings(bundle)
    },
    visual: {
      images: countVisualImages(bundle),
      markings: countVisualMarkings(bundle),
      lastEdited: visualUpdated,
      lastEditedLabel: formatRelativeTime(visualUpdated)
    },
    materials: {
      total: bundle.materials.length,
      purchased: materialsPurchased,
      pending: bundle.materials.length - materialsPurchased,
      progress: bundle.materials.length
        ? Math.round((materialsPurchased / bundle.materials.length) * 100)
        : 0
    },
    fabrics: {
      total: bundle.fabrics.length,
      selectedName: selectedFabric?.fabric_name ?? null,
      metersNeeded: selectedFabric?.quantity_needed ?? bundle.fabrics.reduce((sum, fabric) => sum + (fabric.quantity_needed ?? 0), 0)
    },
    stl: {
      total: bundle.stlFiles.length,
      completed: stlCompleted,
      pending: bundle.stlFiles.length - stlCompleted
    },
    shopping: {
      pendingCount: shoppingSummary.pendingCount,
      nextPurchase: shoppingItems[0]?.name ?? null,
      estimatedTotal: shoppingSummary.estimated
    },
    finance: {
      planned,
      spent,
      remaining: Math.max(planned - spent, 0),
      spentRatio: planned > 0 ? Math.min(spent / planned, 1) : 0
    },
    competition: {
      eventName: bundle.competition?.event_name ?? bundle.project.target_event,
      daysRemaining: competitionDays,
      checklistDone: checklistItems.filter((item) => item.done).length,
      checklistTotal: checklistItems.length
    },
    schedule: {
      completed: bundle.tasks.filter((task) => task.board_column === "concluido").length,
      pending: pendingTasks.length,
      critical: criticalTasks.length
    },
    notes: {
      total: bundle.notes.length,
      lastEdited: notesUpdated,
      lastEditedLabel: formatRelativeTime(notesUpdated)
    },
    coverImageUrl
  };

  return {
    ...partialSummary,
    alerts: buildAlerts(bundle, partialSummary)
  };
}
