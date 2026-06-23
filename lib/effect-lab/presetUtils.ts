import { getDefaultThemeForRenderer } from "./themeSchemas";
import type {
  EffectLabLayer,
  EffectLabLayerPatch,
  EffectLabPresetDefinition,
  EffectLabPresetInstance,
  EffectLabThemeTokens
} from "./types";

export function cloneLayers(layers: EffectLabLayer[]): EffectLabLayer[] {
  return layers.map((layer) => ({
    ...layer,
    transform: { ...layer.transform }
  }));
}

export function instanceFromDefinition(definition: EffectLabPresetDefinition): EffectLabPresetInstance {
  const now = new Date().toISOString();

  return {
    id: definition.id,
    definitionId: definition.id,
    rendererId: definition.rendererId,
    name: definition.name,
    category: definition.category,
    description: definition.description,
    layers: cloneLayers(definition.defaultLayers),
    theme: { ...definition.defaultTheme },
    createdAt: now,
    updatedAt: now,
    isBuiltIn: true
  };
}

export function duplicatePreset(preset: EffectLabPresetInstance): EffectLabPresetInstance {
  const now = new Date().toISOString();

  return {
    ...preset,
    id: `${preset.definitionId}-copy-${Date.now()}`,
    name: `${preset.name} (cópia)`,
    layers: cloneLayers(preset.layers),
    theme: { ...preset.theme },
    createdAt: now,
    updatedAt: now,
    isBuiltIn: false
  };
}

export function createBlankPreset(name: string): EffectLabPresetInstance {
  const now = new Date().toISOString();
  const id = `custom-${Date.now()}`;

  return {
    id,
    definitionId: "organic-lily-frame",
    rendererId: "organic-lily-frame",
    name,
    category: "organic",
    description: "Preset personalizado criado no Effect Lab.",
    layers: cloneLayers([]),
    theme: getDefaultThemeForRenderer("organic-lily-frame"),
    createdAt: now,
    updatedAt: now,
    isBuiltIn: false
  };
}

export function updateLayer(
  layers: EffectLabLayer[],
  layerId: string,
  patch: EffectLabLayerPatch
): EffectLabLayer[] {
  return layers.map((layer) => {
    if (layer.id !== layerId) {
      return layer;
    }

    return {
      ...layer,
      ...patch,
      transform: {
        ...layer.transform,
        ...patch.transform
      }
    };
  });
}
