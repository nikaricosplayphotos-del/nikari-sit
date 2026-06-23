"use client";

import { GROUP_COSPLAYER_NAME, GROUP_TAG, PLACEHOLDER_COSPLAYER_NAME } from "@/lib/photos/groupPhoto";
import type { PhotoEditPreset } from "@/lib/types";

type PhotoEditPresetFieldsetProps = {
  preset: PhotoEditPreset | null;
  onChange: (preset: PhotoEditPreset | null) => void;
  compact?: boolean;
};

export function detectPhotoEditPreset(cosplayer: string): PhotoEditPreset | null {
  const normalized = cosplayer.trim();

  if (normalized.toLowerCase() === GROUP_COSPLAYER_NAME.toLowerCase()) {
    return "grupo";
  }

  if (normalized === PLACEHOLDER_COSPLAYER_NAME) {
    return "dash";
  }

  return null;
}

export function PhotoEditPresetFieldset({ preset, onChange, compact = false }: PhotoEditPresetFieldsetProps) {
  const legendClass = compact
    ? "text-[10px] font-black uppercase tracking-[0.16em] text-accent"
    : "text-[10px] font-black uppercase tracking-[0.18em] text-accent";

  const optionClass = (active: boolean, tone: "default" | "grupo" | "dash" = "default") =>
    `flex cursor-pointer items-start gap-2.5 rounded-xl border px-3 transition ${
      compact ? "py-2.5" : "py-3"
    } ${
      active
        ? tone === "dash"
          ? "border-error/45 bg-error/10"
          : tone === "grupo"
            ? "border-violet-400/40 bg-violet-500/10"
            : "border-accent/45 bg-accent/10"
        : "border-foreground/10 bg-foreground/[0.02] hover:border-foreground/20"
    }`;

  return (
    <fieldset>
      <legend className={legendClass}>Atalho</legend>

      <label className={`${optionClass(preset === "grupo", "grupo")} ${compact ? "mt-2" : "mt-3"}`}>
        <input
          type="radio"
          name="photoEditPreset"
          checked={preset === "grupo"}
          onChange={() => onChange("grupo")}
          className={`${compact ? "mt-0.5" : "mt-1"} shrink-0 accent-[var(--accent)]`}
        />
        <span>
          <span className={`font-semibold text-foreground ${compact ? "text-xs" : "text-sm"}`}>Grupo</span>
          <span className={`mt-1 block leading-relaxed text-foreground/45 ${compact ? "text-[10px]" : "text-xs"}`}>
            Cosplayer <span className="text-violet-200/85">{GROUP_COSPLAYER_NAME}</span> + tag{" "}
            <span className="text-violet-200/85">{GROUP_TAG}</span>
          </span>
        </span>
      </label>

      <label className={`${optionClass(preset === "dash", "dash")} mt-2`}>
        <input
          type="radio"
          name="photoEditPreset"
          checked={preset === "dash"}
          onChange={() => onChange("dash")}
          className="mt-0.5 shrink-0 accent-[var(--error)]"
        />
        <span>
          <span className={`font-semibold text-foreground ${compact ? "text-xs" : "text-sm"}`}>{PLACEHOLDER_COSPLAYER_NAME}</span>
          <span className={`mt-1 block leading-relaxed text-foreground/45 ${compact ? "text-[10px]" : "text-xs"}`}>
            Cosplayer <span className="text-error/85">{PLACEHOLDER_COSPLAYER_NAME}</span> preenchido automaticamente — informe as tags abaixo.
          </span>
        </span>
      </label>

      <label className={`${optionClass(preset === null)} mt-2`}>
        <input
          type="radio"
          name="photoEditPreset"
          checked={preset === null}
          onChange={() => onChange(null)}
          className="shrink-0 accent-[var(--accent)]"
        />
        <span className={`text-foreground/75 ${compact ? "text-xs" : "text-sm"}`}>Personalizar cosplayer e tags</span>
      </label>
    </fieldset>
  );
}
