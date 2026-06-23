import type { CosplayProjectBundle } from "@/lib/cosplay/types";

export const CONSTRUCTION_CHECKLIST_NOTE_PREFIX = "__nikari_construcao__";

export const CONSTRUCTION_PROGRESS_SECTION_IDS = [
  "materiais",
  "tecidos",
  "peruca",
  "maquiagem"
] as const;

export type ConstructionProgressSectionId = (typeof CONSTRUCTION_PROGRESS_SECTION_IDS)[number];

export const CONSTRUCTION_PROGRESS_SECTIONS: { id: ConstructionProgressSectionId; label: string }[] = [
  { id: "materiais", label: "Materiais" },
  { id: "tecidos", label: "Tecidos" },
  { id: "peruca", label: "Peruca" },
  { id: "maquiagem", label: "Maquiagem" }
];

export function getConstructionChecklistNoteTitle(sectionId: string) {
  return `${CONSTRUCTION_CHECKLIST_NOTE_PREFIX}${sectionId}`;
}

export function findConstructionChecklistNote(bundle: CosplayProjectBundle, sectionId: string) {
  const title = getConstructionChecklistNoteTitle(sectionId);
  return bundle.notes.find((note) => note.title === title) ?? null;
}

export type ConstructionSectionStats = {
  id: ConstructionProgressSectionId;
  label: string;
  done: number;
  total: number;
  modulePercent: number;
  detail: string;
  active: boolean;
};

function fabricValue(fabric: CosplayProjectBundle["fabrics"][number]) {
  return Number(fabric.value ?? fabric.price_per_meter ?? 0);
}

function getSectionChecklistItems(bundle: CosplayProjectBundle, sectionId: ConstructionProgressSectionId): boolean[] {
  switch (sectionId) {
    case "materiais": {
      const materialItems = bundle.materials.map((item) => item.purchased);
      const stlItems = bundle.stlFiles.map((file) => file.status === "finalizado");
      return [...materialItems, ...stlItems];
    }
    case "tecidos":
      return bundle.fabrics.map((fabric) => fabric.purchased);
    case "peruca":
      return bundle.wigItems.map((item) => item.purchased);
    case "maquiagem":
      return bundle.makeupImages.map(() => true);
    default:
      return [];
  }
}

export function getConstructionSectionStats(
  bundle: CosplayProjectBundle,
  sectionId: ConstructionProgressSectionId
): ConstructionSectionStats {
  const label = CONSTRUCTION_PROGRESS_SECTIONS.find((item) => item.id === sectionId)?.label ?? sectionId;
  const items = getSectionChecklistItems(bundle, sectionId);
  const total = items.length;
  const done = items.filter(Boolean).length;
  const active = total > 0;
  const modulePercent = total > 0 ? Math.round((done / total) * 100) : 0;

  return {
    id: sectionId,
    label,
    done,
    total,
    modulePercent,
    detail: active ? `${done} de ${total} concluídos` : "Nenhum item cadastrado",
    active
  };
}

export function getActiveConstructionSectionStats(bundle: CosplayProjectBundle): ConstructionSectionStats[] {
  return CONSTRUCTION_PROGRESS_SECTIONS.map((section) => getConstructionSectionStats(bundle, section.id)).filter(
    (section) => section.active
  );
}

export function resolveFabricDisplayValue(fabric: CosplayProjectBundle["fabrics"][number]) {
  return fabricValue(fabric);
}
