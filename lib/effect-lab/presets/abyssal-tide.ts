import {
  ABYSSAL_TIDE_DEFAULT_THEME,
  ABYSSAL_TIDE_THEME_FIELDS
} from "../themeSchemas";
import type { EffectLabPresetDefinition } from "../types";

export const ABYSSAL_TIDE_PRESET: EffectLabPresetDefinition = {
  id: "abyssal-tide",
  rendererId: "abyssal-tide",
  name: "Abyssal Tide",
  category: "abyssal-tide",
  description:
    "Ecossistema de oceano profundo — correntes vivas, cáusticas de luz, plâncton bioluminescente e fauna distante deslizando pela moldura.",
  themeFields: ABYSSAL_TIDE_THEME_FIELDS,
  defaultTheme: ABYSSAL_TIDE_DEFAULT_THEME,
  defaultLayers: [
    {
      id: "depth",
      kind: "glow",
      label: "Profundidade abissal",
      enabled: true,
      transform: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 }
    },
    {
      id: "life",
      kind: "particles",
      label: "Vida marinha distante",
      enabled: true,
      transform: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 0.5 }
    },
    {
      id: "caustics",
      kind: "light-rays",
      label: "Cáusticas de luz",
      enabled: true,
      transform: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 0.55 }
    },
    {
      id: "currents",
      kind: "mist",
      label: "Correntes oceânicas",
      enabled: true,
      transform: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 0.85 }
    },
    {
      id: "plankton",
      kind: "particles",
      label: "Plâncton bioluminescente",
      enabled: true,
      transform: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 0.9 }
    },
    {
      id: "ornaments",
      kind: "ornaments",
      label: "Moldura de coral",
      enabled: true,
      transform: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 0.85 }
    }
  ]
};
