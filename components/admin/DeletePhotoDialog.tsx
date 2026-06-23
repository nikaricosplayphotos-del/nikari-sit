"use client";

import { useEffect, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import type { Photo } from "@/lib/types";
import { deletePhotoAction } from "@/services/adminActions";

type DeletePhotoDialogProps = {
  photo: Photo | null;
  onClose: () => void;
  onDeleted?: (photo: Photo) => void;
};

export function DeletePhotoDialog({ photo, onClose, onDeleted }: DeletePhotoDialogProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (photo) {
      setError("");
    }
  }, [photo]);

  useEffect(() => {
    if (!photo) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isPending) {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [photo, isPending, onClose]);

  if (!photo || !mounted) {
    return null;
  }

  const selectedPhoto = photo;

  function confirmDelete() {
    setError("");

    startTransition(async () => {
      try {
        await deletePhotoAction(selectedPhoto.id);
        onDeleted?.(selectedPhoto);
        onClose();
        router.refresh();
      } catch (caughtError) {
        setError(caughtError instanceof Error ? caughtError.message : "Não foi possível excluir a foto.");
      }
    });
  }

  return createPortal(
    <div className="fixed inset-0 z-[140] flex items-center justify-center px-4">
      <button
        type="button"
        aria-label="Cancelar exclusão da foto"
        onClick={onClose}
        disabled={isPending}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
      />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-photo-title"
        className="relative w-full max-w-md overflow-hidden rounded-[2rem] border border-red-300/20 bg-[#111214] p-6 shadow-[0_30px_90px_rgba(0,0,0,0.58)]"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-red-200/40 to-transparent" />
        <p className="text-[10px] font-black uppercase tracking-[0.28em] text-red-200/70">Confirmar exclusão</p>
        <h2 id="delete-photo-title" className="mt-3 font-display text-2xl font-black uppercase tracking-[0.12em] text-white">
          Excluir foto?
        </h2>
        <p className="mt-4 text-sm leading-6 text-white/55">
          Você está prestes a excluir <span className="font-bold text-white">{photo.title}</span>. Esta ação não pode ser
          desfeita.
        </p>

        {error ? <p className="mt-4 rounded-2xl border border-red-300/20 bg-red-500/10 px-4 py-3 text-sm text-red-100">{error}</p> : null}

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
            {isPending ? "Excluindo..." : "Sim, excluir"}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
