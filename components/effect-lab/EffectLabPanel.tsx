"use client";



import { useEffectLabState } from "./useEffectLabState";

import { EffectLabPresetLibrary } from "./EffectLabPresetLibrary";

import { EffectLabPreview } from "./EffectLabPreview";

import "./effect-lab.css";



import { themeIdFromRendererId } from "@/lib/effect-lab/themeSchemas";

export function EffectLabPanel() {
  const {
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
  } = useEffectLabState();



  if (!workspace) {

    return <div className="effect-lab-loading">Carregando Effect Lab…</div>;

  }



  return (

    <div className="effect-lab-shell">

      <div className="effect-lab-shell__ambient effect-lab-shell__ambient--left" aria-hidden />

      <div className="effect-lab-shell__ambient effect-lab-shell__ambient--right" aria-hidden />



      <header className="effect-lab-shell__intro">

        <p className="effect-lab-eyebrow">Sandbox de pré-visualização</p>

        <p className="effect-lab-shell__copy">

          Ambiente de teste e QA — edite camadas e cores, depois use <strong>Aplicar no site</strong> para publicar nos perfis que usam o tema.

        </p>

        <div className="effect-lab-shell__future">

          <span>Showcase / Vitrine</span>

          <span>Card Colaborador</span>

          <span>Perfil completo</span>

          <span>Mobile</span>

        </div>

      </header>



      <div className="effect-lab-workspace">

        <EffectLabPresetLibrary

          presets={workspace.presets}

          activePresetId={workspace.activePresetId}

          editingPresetId={workspace.editingPresetId}

          onApply={applyPreset}

          onEdit={startEditing}

        />



        <EffectLabPreview
          preset={activePreset}
          editingPreset={editingPreset}
          onLayerChange={updatePresetLayer}
          onResetLayers={resetPresetLayers}
          onThemeChange={updatePresetTheme}
          onResetTheme={resetPresetTheme}
          onPublish={publishPreset}
          onMetaChange={updatePresetMeta}
          onCloseEditor={stopEditing}
          publishError={publishError}
          isPublishing={isPublishing}
          publishedAt={
            editingPreset ? publishedAtByTheme[themeIdFromRendererId(editingPreset.rendererId) ?? ""] ?? null : null
          }
        />

      </div>

    </div>

  );

}

