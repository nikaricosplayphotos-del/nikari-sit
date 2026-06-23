import {
  SPIRIT_BLOSSOM_DEFAULT_THEME,
  SPIRIT_BLOSSOM_THEME_FIELDS
} from "../themeSchemas";
import type { EffectLabPresetDefinition } from "../types";

export const SPIRIT_BLOSSOM_FRAME_PRESET: EffectLabPresetDefinition = {
  id: "spirit-blossom-frame",
  rendererId: "spirit-blossom-frame",
  name: "Spirit Blossom",
  category: "spirit-blossom",
  description:
    "Pétalas sakura caindo dos cantos superiores — mesmo efeito do perfil Sayuri Spirit Blossom, para molduras de foto.",
  themeFields: SPIRIT_BLOSSOM_THEME_FIELDS,
  defaultTheme: SPIRIT_BLOSSOM_DEFAULT_THEME,
  defaultLayers: [
    {
      id: "glow",
      kind: "glow",
      label: "Brilho rosado",
      enabled: true,
      transform: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 0.7 }
    },
    {
      id: "mist",
      kind: "mist",
      label: "Névoa suave",
      enabled: true,
      transform: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 0.45 }
    },
    {
      id: "petals",
      kind: "petals",
      label: "Pétalas nos cantos",
      enabled: true,
      transform: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 0.9 }
    },
    {
      id: "ornaments",
      kind: "ornaments",
      label: "Cantos florais",
      enabled: true,
      transform: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 0.85 }
    }
  ]
};
