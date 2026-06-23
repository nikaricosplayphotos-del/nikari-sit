"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  EFFECT_LAB_CATEGORIES,
  EFFECT_LAB_CATEGORY_ORDER
} from "@/lib/effect-lab/categories";
import type { EffectLabCategory, EffectLabPresetInstance } from "@/lib/effect-lab/types";

type CategoryFilter = EffectLabCategory | "all";

type EffectLabCategoryPickerProps = {
  presets: EffectLabPresetInstance[];
  value: CategoryFilter;
  onChange: (value: CategoryFilter) => void;
};

function countForCategory(presets: EffectLabPresetInstance[], category: CategoryFilter) {
  if (category === "all") {
    return presets.length;
  }

  return presets.filter((preset) => preset.category === category).length;
}

function labelForFilter(value: CategoryFilter) {
  if (value === "all") {
    return { emoji: "📚", label: "Todos os presets" };
  }

  const category = EFFECT_LAB_CATEGORIES[value];
  return { emoji: category.emoji, label: category.label };
}

export function EffectLabCategoryPicker({ presets, value, onChange }: EffectLabCategoryPickerProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const selected = labelForFilter(value);
  const selectedCount = countForCategory(presets, value);

  useEffect(() => {
    if (!open) {
      return;
    }

    function handlePointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  function selectCategory(category: CategoryFilter) {
    onChange(category);
    setOpen(false);
  }

  const menuOptions: CategoryFilter[] = ["all", ...EFFECT_LAB_CATEGORY_ORDER];

  return (
    <div ref={rootRef} className="effect-lab-category-picker">
      <button
        type="button"
        className={`effect-lab-category-picker__trigger ${open ? "is-open" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((current) => !current)}
      >
        <span className="effect-lab-category-picker__trigger-main">
          <span className="effect-lab-category-picker__emoji" aria-hidden>
            {selected.emoji}
          </span>
          <span className="effect-lab-category-picker__label">{selected.label}</span>
        </span>
        <span className="effect-lab-category-picker__meta">
          <span className="effect-lab-category-picker__count">{selectedCount}</span>
          <span className="effect-lab-category-picker__chevron" aria-hidden>
            ▾
          </span>
        </span>
      </button>

      {open ? (
        <ul id={listId} className="effect-lab-category-picker__menu admin-scroll-orange" role="listbox">
          {menuOptions.map((category) => {
            const option = labelForFilter(category);
            const count = countForCategory(presets, category);
            const isActive = value === category;
            const accent =
              category === "all" ? "#ff9a3d" : EFFECT_LAB_CATEGORIES[category].accent;

            return (
              <li key={category} role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  className={`effect-lab-category-picker__option ${isActive ? "is-active" : ""}`}
                  onClick={() => selectCategory(category)}
                >
                  <span className="effect-lab-category-picker__option-main">
                    <span className="effect-lab-category-picker__emoji" aria-hidden>
                      {option.emoji}
                    </span>
                    <span>{option.label}</span>
                  </span>
                  <span className="effect-lab-category-picker__count" style={{ color: accent }}>
                    {count}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
