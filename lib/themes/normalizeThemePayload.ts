export function normalizeThemePayload(preset: any) {
  return {
    theme: structuredClone(preset.theme ?? {}),
    layers: structuredClone(preset.layers ?? []).map((layer: any) => ({
      ...layer,
    })),
  };
}