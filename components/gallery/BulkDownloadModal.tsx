"use client";

import { useEffect, useState, useTransition } from "react";
import {
  downloadPhotosAsZip,
  downloadPhotosIndividually,
  isMobileDownloadDefault
} from "@/lib/photos/bulkDownloadClient";
import { DownloadCollaboratorNotice } from "@/components/gallery/DownloadCollaboratorNotice";
import { InlineHelpTip } from "@/components/gallery/InlineHelpTip";
import { usePhotoSelection } from "@/contexts/PhotoSelectionContext";

type DownloadFormat = "zip" | "individual";

type BulkDownloadModalProps = {
  open: boolean;
  onClose: () => void;
};

export function BulkDownloadModal({ open, onClose }: BulkDownloadModalProps) {
  const { selectedPhotos, selectionCount, estimatedSizeLabel, clear } = usePhotoSelection();
  const [format, setFormat] = useState<DownloadFormat>("zip");
  const [error, setError] = useState("");
  const [progress, setProgress] = useState("");
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (open) {
      setFormat(isMobileDownloadDefault() ? "individual" : "zip");
      setError("");
      setProgress("");
    }
  }, [open]);

  if (!open) {
    return null;
  }

  function handleConfirm() {
    setError("");
    setProgress("");

    startTransition(async () => {
      try {
        if (format === "zip") {
          setProgress("Preparando arquivo ZIP...");
          await downloadPhotosAsZip(selectedPhotos.map((photo) => photo.id));
        } else {
          await downloadPhotosIndividually(selectedPhotos, (completed, total) => {
            setProgress(`Baixando ${completed} de ${total}...`);
          });
        }

        clear();
        onClose();
      } catch (caughtError) {
        setError(caughtError instanceof Error ? caughtError.message : "Não foi possível iniciar o download.");
      }
    });
  }

  return (
    <div className="fixed inset-0 z-[95] flex items-end justify-center p-0 sm:items-center sm:p-4">
      <button type="button" aria-label="Fechar confirmação" onClick={onClose} className="absolute inset-0 bg-overlay-soft/72 backdrop-blur-sm" />

      <section className="relative flex max-h-[min(92dvh,760px)] w-full max-w-md flex-col overflow-hidden rounded-t-[1.75rem] border border-foreground/10 bg-surface-elevated shadow-[0_32px_90px_rgba(0,0,0,0.6)] sm:max-h-none sm:rounded-[1.75rem]">
        <div className="shrink-0 border-b border-foreground/10 px-4 pb-4 pt-5 sm:p-5">
          <p className="text-[10px] font-black uppercase tracking-[0.22em] text-accent sm:tracking-[0.28em]">Download em lote</p>
          <h2 className="mt-2 font-display text-lg font-black leading-snug text-foreground sm:text-xl">
            Você selecionou {selectionCount} fotos.
          </h2>
          <p className="mt-2 text-sm text-foreground/55">
            Tamanho estimado: <span className="font-semibold text-foreground">{estimatedSizeLabel}</span>
          </p>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 sm:p-5">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-foreground/45">Formato</p>
            <div className="mt-3 space-y-2">
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-foreground/10 bg-foreground/[0.02] px-3 py-2.5">
                <input
                  type="radio"
                  name="downloadFormat"
                  checked={format === "zip"}
                  onChange={() => setFormat("zip")}
                  className="accent-accent"
                />
                <span className="inline-flex flex-1 items-center gap-1.5 text-sm text-foreground/75">
                  Arquivo ZIP
                  <InlineHelpTip
                    ariaLabel="O que é download em ZIP"
                    title="Arquivo ZIP"
                    placement="below"
                  >
                    <p>
                      Baixa um único arquivo compactado com todas as fotos selecionadas. Ideal no computador: salve o
                      .zip e extraia quando quiser.
                    </p>
                  </InlineHelpTip>
                </span>
              </label>
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-foreground/10 bg-foreground/[0.02] px-3 py-2.5">
                <input
                  type="radio"
                  name="downloadFormat"
                  checked={format === "individual"}
                  onChange={() => setFormat("individual")}
                  className="accent-accent"
                />
                <span className="inline-flex flex-1 items-center gap-1.5 text-sm text-foreground/75">
                  Arquivos individuais
                  <InlineHelpTip
                    ariaLabel="O que é download individual"
                    title="Arquivos individuais"
                    placement="below"
                  >
                    <p>
                      Cada foto é baixada separadamente, com o nome original do arquivo. Melhor no celular, onde o
                      navegador costuma salvar direto na galeria ou nos downloads.
                    </p>
                  </InlineHelpTip>
                </span>
              </label>
            </div>
          </div>

          <DownloadCollaboratorNotice compact />

          <p className="text-sm text-foreground/55">Deseja iniciar o download?</p>
          {progress ? <p className="text-xs font-semibold text-accent-soft">{progress}</p> : null}
          {error ? <p className="rounded-xl border border-error/20 bg-error/10 px-3 py-2 text-sm text-error">{error}</p> : null}
        </div>

        <div className="flex shrink-0 flex-col gap-2 border-t border-foreground/10 px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:flex-row sm:justify-end sm:p-5">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="w-full rounded-full border border-foreground/10 px-5 py-3 text-sm font-bold text-foreground/65 transition hover:text-foreground disabled:opacity-45 sm:w-auto"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isPending}
            className="neon-button w-full rounded-full px-5 py-3 text-sm disabled:opacity-50 sm:w-auto"
          >
            {isPending ? "Iniciando..." : "Baixar"}
          </button>
        </div>
      </section>
    </div>
  );
}
