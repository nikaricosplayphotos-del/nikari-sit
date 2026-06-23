import { ORGANIC_LILY_FRAME_PRESET } from "./presets/organic-lily-frame";
import { SPIRIT_BLOSSOM_FRAME_PRESET } from "./presets/spirit-blossom-frame";
import { ABYSSAL_TIDE_PRESET } from "./presets/abyssal-tide";
import { COLLABORATOR_LEGEND_PRESET } from "./presets/collaborator-legend";
import type { EffectLabPresetDefinition, EffectLabRendererId } from "./types";

export const EFFECT_LAB_PRESET_DEFINITIONS: EffectLabPresetDefinition[] = [
  ORGANIC_LILY_FRAME_PRESET,
  SPIRIT_BLOSSOM_FRAME_PRESET,
  ABYSSAL_TIDE_PRESET,
  COLLABORATOR_LEGEND_PRESET
];

export const EFFECT_LAB_PRESET_MAP = Object.fromEntries(
  EFFECT_LAB_PRESET_DEFINITIONS.map((preset) => [preset.id, preset])
) as Record<string, EffectLabPresetDefinition>;

export function getPresetDefinition(id: string) {
  return EFFECT_LAB_PRESET_MAP[id] ?? null;
}

export function getRendererIdForDefinition(definitionId: string): EffectLabRendererId {
  return getPresetDefinition(definitionId)?.rendererId ?? "organic-lily-frame";
}
