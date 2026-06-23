"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { cosplayButtonClass, cosplayInputClass } from "../cosplayUi";

type VisualStudySaveNameDialogProps = {
  open: boolean;
  initialName: string;
  isPending: boolean;
  error?: string | null;
  onConfirm: (name: string) => void;
  onClose: () => void;
};

export function VisualStudySaveNameDialog({
  open,
  initialName,
  isPending,
  error,
  onConfirm,
  onClose
}: VisualStudySaveNameDialogProps) {
  const [mounted, setMounted] = useState(false);
  const [name, setName] = useState(initialName);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (open) {
      setName(initialName);
    }
  }, [initialName, open]);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isPending) {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, isPending, onClose]);

  if (!open || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[140] flex items-center justify-center px-4">
      <button
        type="button"
        aria-label="Cancelar"
        onClick={onClose}
        disabled={isPending}
        className="absolute inset-0 bg-black/75 backdrop-blur-sm"
      />
      <div
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[#ffb7d5]/20 bg-[color-mix(in_srgb,var(--surface-elevated)_96%,transparent)] p-5 shadow-[0_24px_80px_rgba(0,0,0,0.55)] backdrop-blur-md"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#ffb7d5]/75">Salvar estudo</p>
        <h2 className="mt-2 text-lg font-semibold text-foreground/95">Nome do estudo visual</h2>
        <p className="mt-1 text-xs text-foreground/45">Escolha um nome para encontrar este estudo depois.</p>
        <input
          className={`${cosplayInputClass} mt-4 w-full text-sm`}
          placeholder="Ex.: Roupa, Peruca, Maquiagem…"
          value={name}
          onChange={(event) => setName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && name.trim() && !isPending) {
              event.preventDefault();
              onConfirm(name.trim());
            }
          }}
          autoFocus
        />
        {error ? <p className="mt-2 text-xs text-error/90">{error}</p> : null}
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button type="button" className={cosplayButtonClass} disabled={isPending} onClick={onClose}>
            Cancelar
          </button>
          <button
            type="button"
            className={`${cosplayButtonClass} border-[#ffb7d5]/50 bg-[#ffb7d5]/20 text-[#ffd6e7] hover:bg-[#ffb7d5]/30`}
            disabled={isPending || !name.trim()}
            onClick={() => onConfirm(name.trim())}
          >
            {isPending ? "Salvando…" : "Salvar estudo"}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
