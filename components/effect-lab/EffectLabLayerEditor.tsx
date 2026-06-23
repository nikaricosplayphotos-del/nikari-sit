"use client";

import { themeIdFromRendererId } from "@/lib/effect-lab/themeSchemas";
import type { EffectLabPresetInstance, EffectLabThemeTokens } from "@/lib/effect-lab/types";
import { EffectLabThemeEditor } from "./EffectLabThemeEditor";

type EffectLabLayerEditorProps = {
  preset: EffectLabPresetInstance;
  onThemeChange: (theme: EffectLabThemeTokens) => void;
  onResetTheme: () => void;
  onPublish: () => void;
  onMetaChange: (patch: Pick<EffectLabPresetInstance, "name" | "description" | "category">) => void;
  onClose: () => void;
  publishError?: string | null;
  isPublishing?: boolean;
  publishedAt?: string | null;
};

export function EffectLabLayerEditor({
  preset,
  onThemeChange,
  onResetTheme,
  onPublish,
  onMetaChange,
  onClose,
  publishError,
  isPublishing = false,
  publishedAt
}: EffectLabLayerEditorProps) {
  const themeId = themeIdFromRendererId(preset.rendererId);

  return (
    <section className="effect-lab-layer-editor" aria-label="Editor de preset">
      <div className="effect-lab-layer-editor__header">
        <div>
          <p className="effect-lab-eyebrow">Editor</p>
          <h3 className="effect-lab-layer-editor__title">Editar preset</h3>
        </div>
        <div className="effect-lab-layer-editor__actions">
          {themeId ? (
            <button
              type="button"
              className="effect-lab-btn effect-lab-btn--publish"
              disabled={isPublishing}
              onClick={onPublish}
            >
              {isPublishing ? "Publicando…" : "Aplicar no site"}
            </button>
          ) : null}
          <button type="button" className="effect-lab-btn effect-lab-btn--ghost" onClick={onClose}>
            Fechar
          </button>
        </div>
      </div>

      {publishError ? <p className="effect-lab-publish-error">{publishError}</p> : null}
      {publishedAt ? (
        <p className="effect-lab-publish-success">Publicado em {new Date(publishedAt).toLocaleString("pt-BR")}.</p>
      ) : null}

      <EffectLabThemeEditor preset={preset} onThemeChange={onThemeChange} onResetTheme={onResetTheme} />

      <div className="effect-lab-layer-editor__meta">
        <label className="effect-lab-field">
          <span>Nome</span>
          <input
            type="text"
            className="effect-lab-input"
            value={preset.name}
            onChange={(event) => onMetaChange({ name: event.target.value, description: preset.description, category: preset.category })}
          />
        </label>
        <label className="effect-lab-field">
          <span>Descrição</span>
          <textarea
            className="effect-lab-input effect-lab-input--textarea"
            rows={2}
            value={preset.description}
            onChange={(event) => onMetaChange({ name: preset.name, description: event.target.value, category: preset.category })}
          />
        </label>
      </div>
    </section>
  );
}
