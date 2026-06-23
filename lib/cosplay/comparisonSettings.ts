import type {
  CosplayComparisonSettings,
  CosplayImageViewportState,
  VisualStudyLayoutMode
} from "@/lib/cosplay/types";

export const DEFAULT_COMPARISON_SETTINGS: CosplayComparisonSettings = {
  annotationsVisible: true,
  drawingsVisible: true,
  viewports: {},
  layoutMode: "side-by-side",
  syncNavigation: false,
  referenceIds: [],
  inspectionMode: false
};

export function parseComparisonSettings(raw: unknown): CosplayComparisonSettings {
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_COMPARISON_SETTINGS };
  }

  const value = raw as CosplayComparisonSettings;

  return {
    annotationsVisible: value.annotationsVisible !== false,
    drawingsVisible: value.drawingsVisible !== false,
    viewports: (value.viewports ?? {}) as Record<string, CosplayImageViewportState>,
    layoutMode: normalizeLayoutMode(value.layoutMode),
    syncNavigation: Boolean(value.syncNavigation),
    referenceIds: Array.isArray(value.referenceIds) ? value.referenceIds : [],
    inspectionMode: Boolean(value.inspectionMode),
    overlayEnabled: Boolean(value.overlayEnabled),
    overlayOpacity:
      typeof value.overlayOpacity === "number"
        ? Math.min(1, Math.max(0, value.overlayOpacity))
        : 0.5,
    overlayPairIds: Array.isArray(value.overlayPairIds) ? (value.overlayPairIds as [string, string]) : null
  };
}

function normalizeLayoutMode(value: unknown): VisualStudyLayoutMode {
  if (value === "grid" || value === "vertical" || value === "single" || value === "side-by-side") {
    return value;
  }
  return "side-by-side";
}

export function chunkComparisonPairs<T>(items: T[]) {
  const rows: [T, T | null][] = [];

  for (let index = 0; index < items.length; index += 2) {
    rows.push([items[index], items[index + 1] ?? null]);
  }

  return rows;
}
