"use client";



import { useMemo, useState } from "react";

import type { EffectLabCategory, EffectLabPresetInstance } from "@/lib/effect-lab/types";

import { EffectLabCategoryPicker } from "./EffectLabCategoryPicker";

import { EffectLabPresetCard } from "./EffectLabPresetCard";

import { EffectLabOrganicHelpTip } from "./EffectLabOrganicHelpTip";



type EffectLabPresetLibraryProps = {

  presets: EffectLabPresetInstance[];

  activePresetId: string | null;

  editingPresetId: string | null;

  onApply: (presetId: string) => void;

  onEdit: (presetId: string) => void;

};



export function EffectLabPresetLibrary({

  presets,

  activePresetId,

  editingPresetId,

  onApply,

  onEdit

}: EffectLabPresetLibraryProps) {

  const [categoryFilter, setCategoryFilter] = useState<EffectLabCategory | "all">("all");



  const filteredPresets = useMemo(() => {

    if (categoryFilter === "all") {

      return presets;

    }



    return presets.filter((preset) => preset.category === categoryFilter);

  }, [categoryFilter, presets]);



  return (

    <aside className="effect-lab-library" aria-label="Biblioteca de presets">

      <div className="effect-lab-library__header">

        <div className="effect-lab-library__title-row">

          <div>

            <p className="effect-lab-eyebrow">Biblioteca</p>

            <h2 className="effect-lab-library__title">Presets</h2>

          </div>

          <EffectLabOrganicHelpTip />

        </div>

        <span className="effect-lab-library__count">{presets.length}</span>

      </div>



      <p className="effect-lab-library__hint">

        Clique para visualizar · <strong>Editar</strong> ajusta as camadas. Presets são criados por código.

      </p>



      <div className="effect-lab-library__picker">

        <EffectLabCategoryPicker

          presets={presets}

          value={categoryFilter}

          onChange={setCategoryFilter}

        />

      </div>



      <div className="effect-lab-library__list admin-scroll-orange">

        {filteredPresets.map((preset) => (

          <EffectLabPresetCard

            key={preset.id}

            preset={preset}

            isActive={preset.id === activePresetId}

            isEditing={preset.id === editingPresetId}

            onApply={() => onApply(preset.id)}

            onEdit={() => onEdit(preset.id)}

          />

        ))}



        {filteredPresets.length === 0 ? (

          <p className="effect-lab-empty">Nenhum preset nesta categoria ainda.</p>

        ) : null}

      </div>

    </aside>

  );

}

