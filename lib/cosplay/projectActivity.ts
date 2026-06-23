import type { CosplayProjectBundle } from "@/lib/cosplay/types";

export type CosplayProjectActivityTab =
  | "visao-geral"
  | "referencias"
  | "construcao"
  | "tarefas"
  | "competicao";

export type CosplayProjectActivitySection =
  | "materiais"
  | "tecidos"
  | "props"
  | "peruca"
  | "maquiagem"
  | "compras";

export type CosplayProjectActivityKind =
  | "referencia"
  | "comparacao"
  | "material"
  | "tecido"
  | "stl"
  | "compra"
  | "nota"
  | "competicao"
  | "projeto"
  | "tarefa";

export type CosplayProjectActivity = {
  id: string;
  kind: CosplayProjectActivityKind;
  label: string;
  detail: string;
  timestamp: string;
  color: string;
  tab: CosplayProjectActivityTab;
  constructionSection?: CosplayProjectActivitySection;
};

export type GroupedActivity = {
  label: string;
  items: CosplayProjectActivity[];
};

function pushActivity(
  list: CosplayProjectActivity[],
  entry: Omit<CosplayProjectActivity, "timestamp"> & { timestamp: string | null | undefined }
) {
  if (!entry.timestamp) return;
  list.push({ ...entry, timestamp: entry.timestamp });
}

function getDayLabel(timestamp: string) {
  const date = new Date(timestamp);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round((startOfToday.getTime() - startOfDate.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Hoje";
  if (diffDays === 1) return "Ontem";
  if (diffDays < 7) return `${diffDays} dias atrás`;
  return new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short" }).format(date);
}

export function buildRecentProjectActivities(bundle: CosplayProjectBundle, limit = 12): CosplayProjectActivity[] {
  return buildGroupedProjectActivities(bundle, limit).flatMap((group) => group.items);
}

export function buildGroupedProjectActivities(bundle: CosplayProjectBundle, limit = 20): GroupedActivity[] {
  const items: CosplayProjectActivity[] = [];

  pushActivity(items, {
    id: `project-${bundle.project.id}`,
    kind: "projeto",
    label: "Projeto criado",
    detail: bundle.project.character_name || bundle.project.name,
    timestamp: bundle.project.created_at,
    color: "#ffb7d5",
    tab: "visao-geral"
  });

  for (const ref of bundle.references) {
    pushActivity(items, {
      id: `ref-${ref.id}`,
      kind: "referencia",
      label: "Referência adicionada",
      detail: ref.title?.trim() || ref.comment?.trim() || "Nova referência visual",
      timestamp: ref.created_at,
      color: "#60a5fa",
      tab: "referencias"
    });
  }

  for (const comparison of bundle.visualComparisons) {
    pushActivity(items, {
      id: `cmp-${comparison.id}`,
      kind: "comparacao",
      label: "Comparação salva",
      detail: comparison.name?.trim() || "Comparação visual",
      timestamp: comparison.updated_at ?? comparison.created_at,
      color: "#c084fc",
      tab: "referencias"
    });
  }

  for (const material of bundle.materials) {
    pushActivity(items, {
      id: `mat-${material.id}`,
      kind: "material",
      label: material.purchased ? "Material comprado" : "Material adicionado",
      detail: material.name,
      timestamp: material.created_at,
      color: "#f472b6",
      tab: "construcao",
      constructionSection: "materiais"
    });
  }

  for (const fabric of bundle.fabrics) {
    pushActivity(items, {
      id: `fab-${fabric.id}`,
      kind: "tecido",
      label: "Tecido registrado",
      detail: fabric.fabric_name,
      timestamp: fabric.created_at,
      color: "#fb7185",
      tab: "construcao",
      constructionSection: "tecidos"
    });
  }

  for (const stl of bundle.stlFiles) {
    pushActivity(items, {
      id: `stl-${stl.id}`,
      kind: "stl",
      label: "Arquivo 3D adicionado",
      detail: stl.name,
      timestamp: stl.created_at,
      color: "#a78bfa",
      tab: "construcao",
      constructionSection: "materiais"
    });
  }

  for (const option of bundle.clothingOptions) {
    pushActivity(items, {
      id: `shop-${option.id}`,
      kind: "compra",
      label: "Opção de compra cadastrada",
      detail: option.shop_name,
      timestamp: option.created_at,
      color: "#fbbf24",
      tab: "construcao",
      constructionSection: "compras"
    });
  }

  for (const task of bundle.tasks) {
    pushActivity(items, {
      id: `task-${task.id}`,
      kind: "tarefa",
      label: "Tarefa criada",
      detail: task.title,
      timestamp: task.updated_at ?? task.created_at,
      color: "#34d399",
      tab: "tarefas"
    });
  }

  for (const note of bundle.notes) {
    pushActivity(items, {
      id: `note-${note.id}`,
      kind: "nota",
      label: "Nota criada",
      detail: note.title?.trim() || "Nova anotação",
      timestamp: note.updated_at ?? note.created_at,
      color: "#94a3b8",
      tab: "visao-geral"
    });
  }

  if (bundle.competition?.updated_at) {
    pushActivity(items, {
      id: "competition",
      kind: "competicao",
      label: "Competição atualizada",
      detail: bundle.competition.event_name?.trim() || "Planejamento de evento",
      timestamp: bundle.competition.updated_at,
      color: "#f59e0b",
      tab: "competicao"
    });
  }

  const sorted = items.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, limit);

  const groups = new Map<string, CosplayProjectActivity[]>();
  for (const item of sorted) {
    const label = getDayLabel(item.timestamp);
    const bucket = groups.get(label) ?? [];
    bucket.push(item);
    groups.set(label, bucket);
  }

  return [...groups.entries()].map(([label, groupItems]) => ({ label, items: groupItems }));
}
