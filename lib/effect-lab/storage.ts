import { EFFECT_LAB_PRESET_DEFINITIONS } from "./presetRegistry";
import { instanceFromDefinition } from "./presetUtils";
import { normalizeEffectLabCategory } from "./categories";
import { mergeThemeTokens } from "./themeSchemas";
import type { EffectLabPresetInstance, EffectLabRendererId, EffectLabWorkspace } from "./types";

const STORAGE_KEY = "nikari_effect_lab_workspace_v10";

const VALID_RENDERER_IDS = new Set(
  EFFECT_LAB_PRESET_DEFINITIONS.map((preset) => preset.rendererId)
);

function isValidRendererId(rendererId: string): rendererId is EffectLabRendererId {
  return VALID_RENDERER_IDS.has(rendererId as EffectLabRendererId);
}

function sanitizePreset(preset: EffectLabPresetInstance): EffectLabPresetInstance | null {
  if (!isValidRendererId(preset.rendererId)) {
    return null;
  }

  return {
    ...preset,
    category: normalizeEffectLabCategory(preset.category),
    theme: preset.theme ?? mergeThemeTokens(preset.rendererId, null)
  };
}

function buildDefaultWorkspace(): EffectLabWorkspace {
  const presets = EFFECT_LAB_PRESET_DEFINITIONS.map(instanceFromDefinition);

  return {
    presets,
    activePresetId: presets[0]?.id ?? null,
    editingPresetId: null
  };
}

export function loadEffectLabWorkspace(): EffectLabWorkspace {
  if (typeof window === "undefined") {
    return buildDefaultWorkspace();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return buildDefaultWorkspace();
    }

    const parsed = JSON.parse(raw) as EffectLabWorkspace;

    if (!Array.isArray(parsed.presets) || parsed.presets.length === 0) {
      return buildDefaultWorkspace();
    }

    const builtInIds = new Set(EFFECT_LAB_PRESET_DEFINITIONS.map((preset) => preset.id));
    // Built-ins always reflect their current definition so default changes
    // (e.g. enabling the ornaments/corner layer) take effect on load. Custom
    // presets created by the user are preserved below.
    const savedById = new Map(parsed.presets.map((preset) => [preset.id, preset]));
    const mergedBuiltIns = EFFECT_LAB_PRESET_DEFINITIONS.map((definition) => {
      const base = instanceFromDefinition(definition);
      const saved = savedById.get(definition.id);

      if (!saved) {
        return base;
      }

      return {
        ...base,
        name: saved.name ?? base.name,
        description: saved.description ?? base.description,
        layers: saved.layers?.length ? saved.layers : base.layers,
        theme: mergeThemeTokens(definition.rendererId, saved.theme)
      };
    });

    const customPresets = parsed.presets
      .filter((preset) => !builtInIds.has(preset.id))
      .map((preset) => sanitizePreset(preset))
      .filter((preset): preset is EffectLabPresetInstance => preset !== null);

    const presets = [...mergedBuiltIns, ...customPresets];
    const presetIds = new Set(presets.map((preset) => preset.id));

    const activePresetId =
      parsed.activePresetId && presetIds.has(parsed.activePresetId)
        ? parsed.activePresetId
        : (mergedBuiltIns[0]?.id ?? null);

    const editingPresetId =
      parsed.editingPresetId && presetIds.has(parsed.editingPresetId) ? parsed.editingPresetId : null;

    return {
      presets,
      activePresetId,
      editingPresetId
    };
  } catch {
    return buildDefaultWorkspace();
  }
}

export function saveEffectLabWorkspace(workspace: EffectLabWorkspace) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
}

export function resetCustomPresets(): EffectLabPresetInstance[] {
  return EFFECT_LAB_PRESET_DEFINITIONS.map(instanceFromDefinition);
}
