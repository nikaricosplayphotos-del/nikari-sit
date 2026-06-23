"use client";

import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { loadEffectLabWorkspace, saveEffectLabWorkspace } from "@/lib/effect-lab/storage";
import { updateLayer } from "@/lib/effect-lab/presetUtils";
import { getPresetDefinition } from "@/lib/effect-lab/presetRegistry";
import { themeIdFromRendererId } from "@/lib/effect-lab/themeSchemas";
import { publishThemeConfigAction } from "@/services/themeConfigActions";
import type { EffectLabPresetInstance, EffectLabThemeTokens, EffectLabWorkspace } from "@/lib/effect-lab/types";

export function useEffectLabState() {
  const [workspace, setWorkspace] = useState<EffectLabWorkspace | null>(null);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [publishedAtByTheme, setPublishedAtByTheme] = useState<Record<string, string | null>>({});
  const [isPublishing, startPublishTransition] = useTransition();

  useEffect(() => {
    setWorkspace(loadEffectLabWorkspace());
  }, []);

  useEffect(() => {
    if (!workspace) {
      return;
    }

    const timer = setTimeout(() => {
      saveEffectLabWorkspace(workspace);
    }, 500);

    return () => clearTimeout(timer);
  }, [workspace]);

  const activePreset = useMemo(
    () => workspace?.presets.find((preset) => preset.id === workspace.activePresetId) ?? null,
    [workspace]
  );

  const editingPreset = useMemo(
    () => workspace?.presets.find((preset) => preset.id === workspace.editingPresetId) ?? null,
    [workspace]
  );

  const patchWorkspace = useCallback((patch: Partial<EffectLabWorkspace>) => {
    setWorkspace((current) => (current ? { ...current, ...patch } : current));
  }, []);

  const patchPreset = useCallback((presetId: string, patch: Partial<EffectLabPresetInstance>) => {
    setWorkspace((current) => {
      if (!current) {
        return current;
      }

      return {
        ...current,
        presets: current.presets.map((preset) =>
          preset.id === presetId
            ? { ...preset, ...patch, updatedAt: new Date().toISOString() }
            : preset
        )
      };
    });
  }, []);

  const applyPreset = useCallback((presetId: string) => {
    patchWorkspace({ activePresetId: presetId, editingPresetId: null });
  }, [patchWorkspace]);

  const startEditing = useCallback((presetId: string) => {
    patchWorkspace({ activePresetId: presetId, editingPresetId: presetId });
  }, [patchWorkspace]);

  const stopEditing = useCallback(() => {
    patchWorkspace({ editingPresetId: null });
  }, [patchWorkspace]);

  const updatePresetMeta = useCallback(
    (presetId: string, patch: Pick<EffectLabPresetInstance, "name" | "description" | "category">) => {
      patchPreset(presetId, patch);
    },
    [patchPreset]
  );

  const updatePresetLayer = useCallback(
    (presetId: string, layerId: string, patch: Parameters<typeof updateLayer>[2]) => {
      setWorkspace((current) => {
        if (!current) {
          return current;
        }

        return {
          ...current,
          presets: current.presets.map((preset) =>
            preset.id === presetId
              ? {
                  ...preset,
                  layers: updateLayer(preset.layers, layerId, patch),
                  updatedAt: new Date().toISOString()
                }
              : preset
          )
        };
      });
    },
    []
  );

  const updatePresetTheme = useCallback((presetId: string, theme: EffectLabThemeTokens) => {
    patchPreset(presetId, { theme });
  }, [patchPreset]);

  const resetPresetLayers = useCallback((presetId: string) => {
    const preset = workspace?.presets.find((item) => item.id === presetId);

    if (!preset) {
      return;
    }

    const definition = getPresetDefinition(preset.definitionId);

    if (!definition) {
      return;
    }

    patchPreset(presetId, {
      layers: definition.defaultLayers.map((layer) => ({
        ...layer,
        transform: { ...layer.transform }
      }))
    });
  }, [patchPreset, workspace?.presets]);

  const resetPresetTheme = useCallback((presetId: string) => {
    const preset = workspace?.presets.find((item) => item.id === presetId);

    if (!preset) {
      return;
    }

    const definition = getPresetDefinition(preset.definitionId);

    if (!definition) {
      return;
    }

    patchPreset(presetId, { theme: { ...definition.defaultTheme } });
  }, [patchPreset, workspace?.presets]);

  const publishPreset = useCallback(
    (presetId: string) => {
      const preset = workspace?.presets.find((item) => item.id === presetId);

      if (!preset) {
        return;
      }

      const themeId = themeIdFromRendererId(preset.rendererId);

      if (!themeId) {
        setPublishError("Este preset não possui tema publicável.");
        return;
      }

      setPublishError(null);

      startPublishTransition(async () => {
        try {
          await publishThemeConfigAction(themeId, {
  layers: JSON.parse(JSON.stringify(preset.layers)),
  theme: JSON.parse(JSON.stringify(preset.theme))
});
          setPublishedAtByTheme((current) => ({
            ...current,
            [themeId]: new Date().toISOString()
          }));
        } catch (error) {
          setPublishError(error instanceof Error ? error.message : "Falha ao publicar tema.");
        }
      });
    },
    [workspace?.presets]
  );

  return {
    workspace,
    activePreset,
    editingPreset,
    applyPreset,
    startEditing,
    stopEditing,
    updatePresetMeta,
    updatePresetLayer,
    updatePresetTheme,
    resetPresetLayers,
    resetPresetTheme,
    publishPreset,
    publishError,
    isPublishing,
    publishedAtByTheme
  };
}
