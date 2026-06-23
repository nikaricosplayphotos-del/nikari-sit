"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getThemeFieldsForRenderer } from "@/lib/effect-lab/themeSchemas";
import type { EffectLabPresetInstance, EffectLabThemeTokens } from "@/lib/effect-lab/types";

type EffectLabThemeEditorProps = {
  preset: EffectLabPresetInstance;
  onThemeChange: (patch: EffectLabThemeTokens) => void;
  onResetTheme: () => void;
};

export function EffectLabThemeEditor({ preset, onThemeChange, onResetTheme }: EffectLabThemeEditorProps) {
  const fields = getThemeFieldsForRenderer(preset.rendererId);
  const [localTheme, setLocalTheme] = useState(preset.theme);
  const rafRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    setLocalTheme(preset.theme);
  }, [preset.id, preset.updatedAt]);

  const emitTheme = useCallback(
    (next: EffectLabThemeTokens) => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }

      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = undefined;
        onThemeChange(next);
      });
    },
    [onThemeChange]
  );

  useEffect(
    () => () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    },
    []
  );

  return (
    <div className="effect-lab-theme-editor">
      <div className="effect-lab-theme-editor__header">
        <p className="effect-lab-eyebrow">Cores</p>
        <button type="button" className="effect-lab-btn effect-lab-btn--ghost" onClick={onResetTheme}>
          Restaurar cores
        </button>
      </div>
      <div className="effect-lab-theme-editor__grid">
        {fields.map((field) => {
          const value = localTheme[field.id] ?? "";

          return (
            <label key={field.id} className="effect-lab-theme-field">
              <span>{field.label}</span>
              <input
                type="color"
                value={toHexColor(value)}
                onChange={(event) => {
                  const next = {
                    ...localTheme,
                    [field.id]: event.target.value
                  };
                  setLocalTheme(next);
                  emitTheme(next);
                }}
              />
            </label>
          );
        })}
      </div>
    </div>
  );
}

function toHexColor(value: string) {
  if (/^#[0-9a-f]{6}$/i.test(value)) {
    return value;
  }

  const rgba = value.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
  if (rgba) {
    const r = Number(rgba[1]).toString(16).padStart(2, "0");
    const g = Number(rgba[2]).toString(16).padStart(2, "0");
    const b = Number(rgba[3]).toString(16).padStart(2, "0");
    return `#${r}${g}${b}`;
  }

  return "#ffffff";
}
