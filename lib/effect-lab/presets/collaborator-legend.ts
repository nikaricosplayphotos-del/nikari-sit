import { makeLayer } from "../presetLayerHelpers";
import {
  COLLABORATOR_LEGEND_DEFAULT_THEME,
  COLLABORATOR_LEGEND_THEME_FIELDS
} from "../themeSchemas";
import type { EffectLabPresetDefinition } from "../types";

export const COLLABORATOR_LEGEND_PRESET: EffectLabPresetDefinition = {
  id: "collaborator-legend",
  rendererId: "collaborator-legend",
  name: "Collaborator Legend",
  category: "collaborator-borders",
  description:
    "A moldura colaborador clássica elevada: traço botânico dourado luminoso, brasão flor-de-lis com halo, aura pulsante, brilho deslizante e partículas — a borda lendária dos colaboradores.",
  themeFields: COLLABORATOR_LEGEND_THEME_FIELDS,
  defaultTheme: COLLABORATOR_LEGEND_DEFAULT_THEME,
  defaultLayers: [
    makeLayer("glow", "glow", "Aura dourada", 0.85),
    makeLayer("frame", "frame", "Moldura botânica", 0.95),
    makeLayer("rays", "light-rays", "Brilho deslizante", 0.55),
    makeLayer("particles", "particles", "Partículas douradas", 0.7)
  ]
};
