"use client";

import { useEffect, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { deletePhotosAction } from "@/services/adminActions";

type BulkDeletePhotosDialogProps = {
  open: boolean;
  photoIds: string[];
  totalCount: number;
  contextLabel?: string;
  onClose: () => void;
  onDeleted: (deletedIds: string[]) => void;
};

export function BulkDeletePhotosDialog({
  open,
  photoIds,
  totalCount,
  contextLabel,
  onClose,
  onDeleted
}: BulkDeletePhotosDialogProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (open) {
      setError("");
    }
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isPending) {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, isPending, onClose]);

  if (!open || !photoIds.length || !mounted) {
    return null;
  }

  const deletingAll = photoIds.length === totalCount && totalCount > 0;
  const countLabel = photoIds.length.toLocaleString("pt-BR");
  const scopeLabel = contextLabel ? ` em ${contextLabel}` : "";

  function confirmDelete() {
    setError("");

    startTransition(async () => {
      try {
        await deletePhotosAction(photoIds);
        onDeleted(photoIds);
        onClose();
        router.refresh();
      } catch (caughtError) {
        setError(caughtError instanceof Error ? caughtError.message : "Não foi possível excluir as fotos.");
      }
    });
  }

  return createPortal(
    <div className="fixed inset-0 z-[140] flex items-center justify-center px-4" data-admin-overlay>
      <button
        type="button"
        aria-label="Cancelar exclusão em massa"
        onClick={onClose}
        disabled={isPending}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
      />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="bulk-delete-title"
        aria-describedby="bulk-delete-description"
        className="relative w-full max-w-md overflow-hidden rounded-[2rem] border border-red-300/20 bg-[#111214] p-6 shadow-[0_30px_90px_rgba(0,0,0,0.58)]"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-red-200/40 to-transparent" />
        <p className="text-[10px] font-black uppercase tracking-[0.28em] text-red-200/70">Confirmar exclusão</p>
        <h2 id="bulk-delete-title" className="mt-3 font-display text-2xl font-black uppercase tracking-[0.12em] text-white">
          {deletingAll ? "Excluir todas?" : "Excluir selecionadas?"}
        </h2>
        <p id="bulk-delete-description" className="mt-4 text-sm leading-6 text-white/55">
          {deletingAll ? (
            <>
              Você está prestes a excluir <span className="font-bold text-white">todas as {countLabel} fotos</span>
              {scopeLabel}. Os arquivos serão removidos do B2 e do acervo.
            </>
          ) : (
            <>
              Você está prestes a excluir <span className="font-bold text-white">{countLabel} foto(s)</span>
              {scopeLabel}. Os arquivos serão removidos do B2 e do acervo.
            </>
          )}{" "}
          Esta ação não pode ser desfeita.
        </p>

        {error ? (
          <p className="mt-4 rounded-2xl border border-red-300/20 bg-red-500/10 px-4 py-3 text-sm text-red-100">{error}</p>
        ) : null}

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            autoFocus
            className="rounded-full border border-white/10 bg-white/[0.03] px-5 py-3 text-xs font-black uppercase tracking-[0.12em] text-white/62 transition hover:border-white/25 hover:text-white disabled:opacity-45"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={confirmDelete}
            disabled={isPending}
            className="rounded-full border border-red-300/30 bg-red-500/18 px-5 py-3 text-xs font-black uppercase tracking-[0.12em] text-red-100 transition hover:border-red-200/60 hover:bg-red-500/25 disabled:opacity-45"
          >
            {isPending ? "Excluindo..." : deletingAll ? "Sim, excluir todas" : "Sim, excluir"}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
