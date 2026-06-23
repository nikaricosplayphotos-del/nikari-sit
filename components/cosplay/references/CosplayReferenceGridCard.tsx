"use client";

import { memo, useState } from "react";
import { COSPLAY_REFERENCE_TYPE_LABELS } from "@/lib/cosplay/constants";
import { getReferencePreviewSrc } from "@/lib/cosplay/referenceCategories";
import type { CosplayReference, CosplayVisualComparison } from "@/lib/cosplay/types";
import { getDrawableAnnotations } from "@/lib/cosplay/visualComparison";
import { CosplayMediaPreview } from "../CosplayImageUpload";
import { CosplayHelpTip } from "../CosplayHelpTip";
import { COSPLAY_PRIMARY_REFERENCE_HELP } from "@/lib/cosplay/cosplayHelpContent";

type CosplayReferenceGridCardProps = {
  reference: CosplayReference;
  selected: boolean;
  savedStudy?: CosplayVisualComparison | null;
  onToggle: () => void;
  onSetPrimary?: () => void;
  onOpenStudy?: (study: CosplayVisualComparison) => void;
};

const touchActionClass = "max-sm:opacity-100 max-sm:h-9 max-sm:w-9";

export const CosplayReferenceGridCard = memo(function CosplayReferenceGridCard({
  reference,
  selected,
  savedStudy = null,
  onToggle,
  onSetPrimary,
  onOpenStudy
}: CosplayReferenceGridCardProps) {
  const previewSrc = getReferencePreviewSrc(reference);
  const isPrimary = reference.is_primary ?? false;
  const hasAnnotations = savedStudy ? getDrawableAnnotations(savedStudy.annotations ?? []).length > 0 : false;
  const [showPlanning, setShowPlanning] = useState(false);
  const typeLabel = COSPLAY_REFERENCE_TYPE_LABELS[reference.type];

  return (
    <article
      className={`group relative mx-auto aspect-[3/4] w-full max-w-[320px] max-sm:max-w-none overflow-hidden rounded-lg border bg-[var(--photo-mat)] transition ${
        selected ? "border-[#ffb7d5]/55 ring-2 ring-[#ffb7d5]/25" : "border-foreground/8 hover:border-[#ffb7d5]/30"
      } ${isPrimary ? "ring-1 ring-[#ffd27a]/35" : ""}`}
    >
      <button
        type="button"
        onClick={onToggle}
        className="absolute inset-0 block w-full text-left"
        aria-pressed={selected}
        aria-label={selected ? "Desmarcar referência" : "Selecionar referência"}
      >
        {previewSrc ? (
          <CosplayMediaPreview src={previewSrc} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center bg-black/40 px-2 text-center text-[11px] text-foreground/40">
            {typeLabel}
          </div>
        )}
        {selected ? <span className="pointer-events-none absolute inset-0 bg-[#ffb7d5]/10" aria-hidden /> : null}
      </button>

      {savedStudy && showPlanning && hasAnnotations ? (
        <div className="pointer-events-none absolute inset-0 bg-[#ffb7d5]/10 ring-2 ring-inset ring-[#ffb7d5]/35" />
      ) : null}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30 opacity-0 transition group-hover:opacity-100 max-sm:opacity-60" />

      <div className="absolute left-1.5 top-1.5 z-20 flex items-center gap-1">
        <button
          type="button"
          aria-pressed={selected}
          aria-label={selected ? "Desmarcar referência" : "Selecionar referência"}
          onClick={(event) => {
            event.stopPropagation();
            onToggle();
          }}
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition ${
            selected
              ? "border-[#ffb7d5]/60 bg-[#ffb7d5] text-[#1a0814]"
              : "border-foreground/20 bg-black/70 text-transparent opacity-0 hover:border-[#ffb7d5]/40 group-hover:opacity-100 max-sm:opacity-100 group-hover:text-foreground/25"
          }`}
        >
          <svg viewBox="0 0 12 12" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M2 6.5l2.5 2.5L10 3.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        {isPrimary ? (
          <span className="rounded bg-[#ffd27a]/20 px-1.5 py-0.5 text-[9px] font-semibold text-[#ffd27a]">★ Principal</span>
        ) : null}
      </div>

      <span className="pointer-events-none absolute right-1.5 top-1.5 z-10 max-w-[calc(100%-1rem)] truncate rounded bg-black/70 px-1.5 py-0.5 text-[9px] font-medium text-foreground/80 backdrop-blur-[2px]">
        {typeLabel}
      </span>

      {onSetPrimary && !isPrimary ? (
        <button
          type="button"
          aria-label="Marcar como referência principal"
          className={`absolute bottom-1.5 left-1.5 z-10 flex items-center gap-0.5 rounded bg-black/65 px-2 py-1 text-[9px] text-foreground/55 opacity-0 transition hover:text-[#ffd27a] group-hover:opacity-100 max-sm:opacity-100 ${touchActionClass}`}
          onClick={(event) => {
            event.stopPropagation();
            onSetPrimary();
          }}
        >
          ★ Principal
        </button>
      ) : null}

      {onSetPrimary && isPrimary ? (
        <div className="absolute bottom-1.5 right-1.5 z-10 flex items-center gap-0.5 opacity-0 transition group-hover:opacity-100 max-sm:opacity-100">
          <CosplayHelpTip title={COSPLAY_PRIMARY_REFERENCE_HELP.title} variant="spirit-blossom" trigger="both">
            <p>{COSPLAY_PRIMARY_REFERENCE_HELP.body}</p>
          </CosplayHelpTip>
          <button
            type="button"
            className="rounded bg-black/65 px-2 py-1 text-[9px] text-foreground/45 hover:text-foreground/70 max-sm:min-h-9"
            onClick={(event) => {
              event.stopPropagation();
              onSetPrimary();
            }}
          >
            Remover ★
          </button>
        </div>
      ) : null}

      {savedStudy ? (
        <div className="absolute bottom-1.5 left-1.5 right-1.5 z-10 flex items-center justify-between gap-1 opacity-0 transition group-hover:opacity-100 max-sm:opacity-100">
          <button
            type="button"
            className="rounded bg-black/75 px-2 py-1 text-[9px] text-[#ffb7d5]/90 hover:text-[#ffb7d5] max-sm:min-h-9"
            onClick={(event) => {
              event.stopPropagation();
              onOpenStudy?.(savedStudy);
            }}
          >
            Estudo salvo
          </button>
          {hasAnnotations ? (
            <button
              type="button"
              className={`rounded px-2 py-1 text-[9px] max-sm:min-h-9 ${
                showPlanning ? "bg-[#ffb7d5]/25 text-[#ffd6e7]" : "bg-black/75 text-foreground/55 hover:text-foreground/80"
              }`}
              onClick={(event) => {
                event.stopPropagation();
                setShowPlanning((value) => !value);
              }}
            >
              {showPlanning ? "Planejamento" : "Original"}
            </button>
          ) : null}
        </div>
      ) : null}

      {reference.comment?.trim() ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-2 pb-2 pt-6 opacity-0 transition group-hover:opacity-100 max-sm:opacity-100">
          <p className="line-clamp-1 text-[10px] font-medium text-foreground/90">{reference.comment.trim()}</p>
        </div>
      ) : null}
    </article>
  );
});
