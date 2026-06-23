"use client";

import type { KeyboardEvent } from "react";
import { getEffectLabCategoryMeta } from "@/lib/effect-lab/categories";
import type { EffectLabPresetInstance } from "@/lib/effect-lab/types";
import { EffectLabPresetThumbnail } from "./EffectLabPresetThumbnail";

type EffectLabPresetCardProps = {
  preset: EffectLabPresetInstance;
  isActive: boolean;
  isEditing: boolean;
  onApply: () => void;
  onEdit: () => void;
};

export function EffectLabPresetCard({
  preset,
  isActive,
  isEditing,
  onApply,
  onEdit
}: EffectLabPresetCardProps) {
  const category = getEffectLabCategoryMeta(preset.category);

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onApply();
    }
  }

  return (
    <article
      role="button"
      tabIndex={0}
      className={`effect-lab-preset-card ${isActive ? "is-active" : ""} ${isEditing ? "is-editing" : ""}`}
      onClick={onApply}
      onKeyDown={handleKeyDown}
      aria-pressed={isActive}
      aria-label={`Selecionar preset ${preset.name}`}
    >
      <div className="effect-lab-preset-card__thumb">
        <div className="effect-lab-preset-card__thumb-art">
          <EffectLabPresetThumbnail rendererId={preset.rendererId} category={preset.category} />
        </div>

        <span className="effect-lab-preset-card__badge" style={{ borderColor: `${category.accent}55` }}>
          {category.emoji}
        </span>

        {isActive ? (
          <span className="effect-lab-preset-card__check" aria-hidden>
            ✓
          </span>
        ) : null}

        <button
          type="button"
          className="effect-lab-preset-card__edit"
          onClick={(event) => {
            event.stopPropagation();
            onEdit();
          }}
          aria-label={`Editar preset ${preset.name}`}
        >
          {isEditing ? "Editando" : "Editar"}
        </button>
      </div>

      <h3 className="effect-lab-preset-card__name" title={preset.name}>
        {preset.name}
      </h3>
      <span className="effect-lab-preset-card__category" style={{ color: category.accent }}>
        {category.label}
      </span>
    </article>
  );
}
