"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getEffectLabCategoryMeta } from "@/lib/effect-lab/categories";
import { DEFAULT_MOCK_COLLABORATOR } from "@/lib/effect-lab/mockData";
import type { EffectLabLayerPatch, EffectLabPresetInstance, EffectLabThemeTokens } from "@/lib/effect-lab/types";
import { EffectLabLayerEditor } from "./EffectLabLayerEditor";
import { EffectLabVitrinePreview } from "./previews/EffectLabVitrinePreview";
import { EffectLabCollaboratorCardPreview } from "./previews/EffectLabCollaboratorCardPreview";

type LayerPatch = EffectLabLayerPatch;

const PREVIEW_MODES = [{ id: "full", label: "Full Profile" }] as const;

type PreviewMode = (typeof PREVIEW_MODES)[number]["id"];

type EffectLabPreviewProps = {
  preset: EffectLabPresetInstance | null;
  editingPreset: EffectLabPresetInstance | null;
  onLayerChange: (presetId: string, layerId: string, patch: LayerPatch) => void;
  onResetLayers: (presetId: string) => void;
  onThemeChange: (presetId: string, theme: EffectLabPresetInstance["theme"]) => void;
  onResetTheme: (presetId: string) => void;
  onPublish: (presetId: string) => void;
  onMetaChange: (presetId: string, patch: Pick<EffectLabPresetInstance, "name" | "description" | "category">) => void;
  onCloseEditor: () => void;
  publishError?: string | null;
  isPublishing?: boolean;
  publishedAt?: string | null;
};

export function EffectLabPreview({
  preset,
  editingPreset,
  onLayerChange,
  onResetLayers,
  onThemeChange,
  onResetTheme,
  onPublish,
  onMetaChange,
  onCloseEditor,
  publishError,
  isPublishing,
  publishedAt
}: EffectLabPreviewProps) {
  const [simulateHover, setSimulateHover] = useState(true);
  const [mode, setMode] = useState<PreviewMode>("full");
  const [liveTheme, setLiveTheme] = useState<EffectLabThemeTokens | null>(null);
  const commitTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const displayPreset = editingPreset ?? preset;

  useEffect(() => {
    if (editingPreset) {
      setLiveTheme(editingPreset.theme);
    }
  }, [editingPreset?.id]);

  useEffect(() => {
    if (editingPreset) {
      setLiveTheme(editingPreset.theme);
    }
  }, [editingPreset?.updatedAt]);

  const handleThemeLiveChange = useCallback(
    (theme: EffectLabThemeTokens) => {
      setLiveTheme(theme);

      if (!editingPreset) {
        return;
      }

      if (commitTimerRef.current) {
        clearTimeout(commitTimerRef.current);
      }

      commitTimerRef.current = setTimeout(() => {
        onThemeChange(editingPreset.id, theme);
      }, 450);
    },
    [editingPreset, onThemeChange]
  );

  useEffect(
    () => () => {
      if (commitTimerRef.current) {
        clearTimeout(commitTimerRef.current);
      }
    },
    []
  );

  const previewPreset =
    displayPreset && liveTheme
      ? { ...displayPreset, theme: liveTheme }
      : displayPreset;

  return (
    <section className="effect-lab-preview" aria-label="Visualizador">
      <div className="effect-lab-preview__header">
        <div>
          <p className="effect-lab-eyebrow">Visualizador</p>
          <h2 className="effect-lab-preview__title">
            {displayPreset ? displayPreset.name : "Selecione um preset"}
          </h2>
          {displayPreset ? (
            <p className="effect-lab-preview__subtitle">
              {getEffectLabCategoryMeta(displayPreset.category).emoji}{" "}
              {getEffectLabCategoryMeta(displayPreset.category).label}
            </p>
          ) : null}
        </div>

        <div className="effect-lab-preview__toggles">
          <span className="effect-lab-sandbox-badge" title="Rascunho local até clicar em Aplicar no site">
            <span className="effect-lab-sandbox-badge__dot" aria-hidden />
            Sandbox • Rascunho local
          </span>
          <label className="effect-lab-layer-toggle effect-lab-preview__motion">
            <input
              type="checkbox"
              checked={simulateHover}
              onChange={(event) => setSimulateHover(event.target.checked)}
            />
            <span>Animações ativas</span>
          </label>
        </div>
      </div>

      {displayPreset ? (
        <div className="effect-lab-preview__modebar">
          <p className="effect-lab-preview__modebar-label">Preview Mode</p>
          <div className="effect-lab-preview__modes" role="tablist" aria-label="Modo de preview">
            {PREVIEW_MODES.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={mode === item.id}
                className={`effect-lab-mode ${mode === item.id ? "is-active" : ""}`}
                onClick={() => setMode(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="effect-lab-preview__stage">
        {previewPreset ? (
          <PreviewStage preset={previewPreset} simulateHover={simulateHover} />
        ) : (
          <div className="effect-lab-empty effect-lab-empty--stage effect-lab-preview__empty">
            Escolha um preset na biblioteca.
          </div>
        )}
      </div>

      {editingPreset ? (
        <EffectLabLayerEditor
          preset={editingPreset}
          onThemeChange={handleThemeLiveChange}
          onResetTheme={() => onResetTheme(editingPreset.id)}
          onPublish={() => onPublish(editingPreset.id)}
          onMetaChange={(patch) => onMetaChange(editingPreset.id, patch)}
          onClose={onCloseEditor}
          publishError={publishError}
          isPublishing={isPublishing}
          publishedAt={publishedAt}
        />
      ) : null}
    </section>
  );
}

type PreviewStageProps = {
  preset: EffectLabPresetInstance;
  simulateHover: boolean;
};

/**
 * Full Profile — the frame (portrait) from the workspace beside the real
 * production collaborator card. Both reflect the live preset.
 */
function PreviewStage({ preset, simulateHover }: PreviewStageProps) {
  const collaborator = DEFAULT_MOCK_COLLABORATOR;

  return (
    <div className="effect-lab-preview__stack">
      <div className="effect-lab-panel-col effect-lab-panel-col--frame">
        <p className="effect-lab-panel-col__label">Frame · Retrato</p>
        <EffectLabVitrinePreview
          preset={preset}
          photoSrc={collaborator.photoSrc}
          name={collaborator.name}
          simulateHover={simulateHover}
        />
      </div>
      <div className="effect-lab-panel-col effect-lab-panel-col--card">
        <p className="effect-lab-panel-col__label">Card do Colaborador</p>
        <EffectLabCollaboratorCardPreview preset={preset} collaborator={collaborator} layout="full" />
      </div>
    </div>
  );
}
