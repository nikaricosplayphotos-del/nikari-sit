"use client";

import { useState } from "react";
import { BulkDownloadModal } from "@/components/gallery/BulkDownloadModal";
import { usePhotoSelection } from "@/contexts/PhotoSelectionContext";

export function SelectionBar() {
  const { selectionCount, estimatedSizeLabel, clear, selectionNotice, clearSelectionNotice, disableSelectionMode } =
    usePhotoSelection();
  const [modalOpen, setModalOpen] = useState(false);

  if (!selectionCount && !selectionNotice) {
    return null;
  }

  return (
    <>
      {selectionNotice ? (
        <div className="fixed inset-x-4 bottom-24 z-[85] mx-auto max-w-lg rounded-2xl border border-warning/20 bg-warning/12 px-4 py-3 text-center text-sm text-warning shadow-[0_18px_50px_rgba(0,0,0,0.45)] md:bottom-8">
          <div className="flex items-center justify-between gap-3">
            <p className="flex-1 text-left">{selectionNotice}</p>
            <button type="button" onClick={clearSelectionNotice} className="text-warning/70 hover:text-foreground" aria-label="Fechar aviso">
              ×
            </button>
          </div>
        </div>
      ) : null}

      {selectionCount ? (
        <div className="fixed inset-x-3 bottom-20 z-[85] rounded-2xl border border-foreground/10 bg-surface-panel/94 p-3 shadow-[0_18px_50px_rgba(0,0,0,0.5)] backdrop-blur-xl md:inset-x-6 md:bottom-6 md:max-w-3xl md:mx-auto">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-bold text-foreground">{selectionCount} foto(s) selecionada(s)</p>
              <p className="text-xs text-foreground/45">Tamanho estimado: {estimatedSizeLabel}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={disableSelectionMode}
                className="rounded-full border border-foreground/10 px-4 py-2.5 text-xs font-bold text-foreground/65 transition hover:text-foreground"
              >
                Concluir
              </button>
              <button
                type="button"
                onClick={clear}
                className="rounded-full border border-foreground/10 px-4 py-2.5 text-xs font-bold text-foreground/65 transition hover:text-foreground"
              >
                Limpar seleção
              </button>
              <button type="button" onClick={() => setModalOpen(true)} className="neon-button rounded-full px-4 py-2.5 text-xs">
                Baixar selecionadas
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <BulkDownloadModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
