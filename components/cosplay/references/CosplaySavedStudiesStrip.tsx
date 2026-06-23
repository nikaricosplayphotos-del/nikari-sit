"use client";

import { Layers, Trash2 } from "lucide-react";
import type { CosplayVisualComparison } from "@/lib/cosplay/types";
import { getComparisonImages, getDrawableAnnotations } from "@/lib/cosplay/visualComparison";
import { listStudyPins } from "@/lib/cosplay/visualStudy";
import { formatDate } from "../cosplayUi";

type CosplaySavedStudiesStripProps = {
  studies: CosplayVisualComparison[];
  isPending: boolean;
  onReopenStudy: (study: CosplayVisualComparison) => void;
  onRequestDelete: (study: CosplayVisualComparison) => void;
};

function studyPreviewUrl(study: CosplayVisualComparison) {
  const images = getComparisonImages(study);
  return images[0]?.url ?? study.original_image_url ?? study.comparison_image_url ?? null;
}

export function CosplaySavedStudiesStrip({
  studies,
  isPending,
  onReopenStudy,
  onRequestDelete
}: CosplaySavedStudiesStripProps) {
  if (studies.length === 0) return null;

  return (
    <section className="shrink-0 border-b border-[#ffb7d5]/10 bg-[linear-gradient(180deg,rgba(255,183,213,0.05)_0%,transparent_100%)] px-3 py-3 sm:px-4">
      <div className="mb-2.5 flex items-center gap-2">
        <span className="flex h-6 w-6 items-center justify-center rounded-md border border-[#ffb7d5]/20 bg-[#ffb7d5]/10 text-[#ffb7d5]">
          <Layers className="h-3 w-3" strokeWidth={1.75} />
        </span>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#ffb7d5]/80">Estudos salvos</p>
          <p className="text-[10px] text-foreground/35">{studies.length} estudo{studies.length === 1 ? "" : "s"}</p>
        </div>
      </div>

      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {studies.map((study) => {
          const preview = studyPreviewUrl(study);
          const images = getComparisonImages(study);
          const pinCount = listStudyPins(getDrawableAnnotations(study.annotations ?? []), images).length;
          const label = study.name?.trim() || "Estudo visual";

          return (
            <li key={study.id}>
              <div className="group flex overflow-hidden rounded-xl border border-foreground/10 bg-foreground/[0.03] transition hover:border-[#ffb7d5]/30 hover:bg-[#ffb7d5]/[0.04]">
                <button
                  type="button"
                  onClick={() => onReopenStudy(study)}
                  className="flex min-w-0 flex-1 items-center gap-2.5 px-2 py-2 text-left"
                >
                  <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-[var(--photo-mat)]">
                    {preview ? (
                      <img src={preview} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[8px] text-foreground/25">—</div>
                    )}
                    {images.length > 1 ? (
                      <span className="absolute bottom-0.5 left-0.5 rounded bg-black/60 px-1 text-[7px] text-white/90">
                        {images.length}
                      </span>
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-foreground/85 group-hover:text-[#ffd6e7]">{label}</p>
                    <p className="mt-0.5 text-[9px] text-foreground/40">
                      {formatDate(study.updated_at ?? study.created_at)}
                      {pinCount > 0 ? ` · ${pinCount} pin${pinCount === 1 ? "" : "s"}` : ""}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  aria-label={`Excluir ${label}`}
                  disabled={isPending}
                  onClick={(event) => {
                    event.stopPropagation();
                    onRequestDelete(study);
                  }}
                  className="flex w-10 shrink-0 items-center justify-center border-l border-foreground/8 text-foreground/35 transition hover:bg-error/10 hover:text-error disabled:opacity-40"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
