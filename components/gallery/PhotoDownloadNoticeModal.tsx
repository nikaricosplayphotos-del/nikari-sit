"use client";

import { DownloadCollaboratorNotice } from "@/components/gallery/DownloadCollaboratorNotice";

type PhotoDownloadNoticeModalProps = {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

const modalShellClass =
  "relative flex max-h-[min(92dvh,720px)] w-full max-w-md flex-col overflow-hidden rounded-t-[1.75rem] border border-foreground/10 bg-surface-elevated shadow-[0_32px_90px_rgba(0,0,0,0.6)] sm:max-h-none sm:rounded-[1.75rem]";

const modalHeaderClass = "shrink-0 border-b border-foreground/10 px-4 pb-4 pt-5 sm:p-5";

const modalBodyClass = "min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:p-5";

const modalFooterClass =
  "flex shrink-0 flex-col gap-2 border-t border-foreground/10 px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:flex-row sm:justify-end sm:p-5";

const cancelButtonClass =
  "w-full rounded-full border border-foreground/10 px-5 py-3 text-sm font-bold text-foreground/65 transition hover:text-foreground sm:w-auto";

const confirmButtonClass =
  "neon-button w-full rounded-full px-5 py-3 text-sm font-black uppercase tracking-[0.12em] sm:w-auto";

export function PhotoDownloadNoticeModal({ open, onClose, onConfirm }: PhotoDownloadNoticeModalProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-4">
      <button
        type="button"
        aria-label="Fechar aviso de download"
        onClick={onClose}
        className="absolute inset-0 bg-overlay-soft/72 backdrop-blur-sm"
      />

      <section role="dialog" aria-modal="true" aria-labelledby="download-notice-title" className={modalShellClass}>
        <div className={modalHeaderClass}>
          <p className="text-[10px] font-black uppercase tracking-[0.22em] text-accent sm:tracking-[0.28em]">Download</p>
          <h2 id="download-notice-title" className="mt-2 font-display text-lg font-black text-foreground sm:text-xl">
            Antes de baixar...
          </h2>
        </div>

        <div className={modalBodyClass}>
          <DownloadCollaboratorNotice />
        </div>

        <div className={modalFooterClass}>
          <button type="button" onClick={onClose} className={cancelButtonClass}>
            Cancelar
          </button>
          <button type="button" onClick={onConfirm} className={confirmButtonClass}>
            Baixar foto
          </button>
        </div>
      </section>
    </div>
  );
}
