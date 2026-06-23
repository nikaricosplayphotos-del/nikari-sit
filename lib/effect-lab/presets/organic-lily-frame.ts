import { makeLayer } from "../presetLayerHelpers";
import {
  CELESTIAL_LILY_DEFAULT_THEME,
  CELESTIAL_LILY_THEME_FIELDS
} from "../themeSchemas";
import type { EffectLabPresetDefinition } from "../types";

export const ORGANIC_LILY_FRAME_PRESET: EffectLabPresetDefinition = {
  id: "organic-lily-frame",
  rendererId: "organic-lily-frame",
  name: "Organic Lily Frame",
  category: "organic",
  description: "Moldura viva estilo Lily Colaborador — lírios, sprays laterais e atmosfera celestial nas bordas da foto.",
  themeFields: CELESTIAL_LILY_THEME_FIELDS,
  defaultTheme: CELESTIAL_LILY_DEFAULT_THEME,
  defaultLayers: [
    makeLayer("glow", "glow", "Brilho ambiente", 1),
    makeLayer("mist", "mist", "Névoa suave", 1),
    makeLayer("frame", "frame", "Moldura orgânica", 1),
    makeLayer("stems-back", "leaves", "Caules (fundo)", 1),
    makeLayer("flowers-bl", "flowers", "Lírios — canto inferior esquerdo", 1),
    makeLayer("flowers-br", "flowers", "Lírios — canto inferior direito", 1),
    makeLayer("flowers-tl", "flowers", "Lírios — camada frontal", 1),
    makeLayer("leaves", "leaves", "Folhas acompanhando caules", 1),
    makeLayer("ornaments", "ornaments", "Cantos de lírio", 1, true)
  ]
};
