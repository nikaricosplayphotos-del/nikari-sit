export type EffectLabCategory = "organic" | "spirit-blossom" | "abyssal-tide" | "collaborator-borders";



export type EffectLabLayerKind =

  | "frame"

  | "flowers"

  | "leaves"

  | "petals"

  | "particles"

  | "glow"

  | "mist"

  | "light-rays"

  | "ornaments";



export type EffectLabLayerTransform = {

  x: number;

  y: number;

  scale: number;

  rotation: number;

  opacity: number;

};



export type EffectLabLayer = {

  id: string;

  kind: EffectLabLayerKind;

  label: string;

  enabled: boolean;

  transform: EffectLabLayerTransform;

};



export type EffectLabRendererId =
  | "organic-lily-frame"
  | "spirit-blossom-frame"
  | "abyssal-tide"
  | "collaborator-legend";



export type EffectLabLayerPatch = Omit<Partial<EffectLabLayer>, "transform"> & {
  transform?: Partial<EffectLabLayerTransform>;
};

export type EffectLabThemeField = {
  id: string;
  label: string;
  type: "color";
};

export type EffectLabThemeTokens = Record<string, string>;

export type EffectLabPresetDefinition = {
  id: string;
  rendererId: EffectLabRendererId;
  name: string;
  category: EffectLabCategory;
  description: string;
  defaultLayers: EffectLabLayer[];
  themeFields: EffectLabThemeField[];
  defaultTheme: EffectLabThemeTokens;
};



export type EffectLabPresetInstance = {

  id: string;

  definitionId: string;

  rendererId: EffectLabRendererId;

  name: string;

  category: EffectLabCategory;

  description: string;

  layers: EffectLabLayer[];
  theme: EffectLabThemeTokens;
  createdAt: string;

  updatedAt: string;

  isBuiltIn: boolean;

};



export type EffectLabWorkspace = {

  presets: EffectLabPresetInstance[];

  activePresetId: string | null;

  editingPresetId: string | null;

};



export const DEFAULT_LAYER_TRANSFORM: EffectLabLayerTransform = {

  x: 0,

  y: 0,

  scale: 1,

  rotation: 0,

  opacity: 1

};
