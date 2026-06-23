"use client";

import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

type ConfirmDialogTone = "danger" | "warning" | "default";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: ConfirmDialogTone;
  isPending?: boolean;
  error?: string;
  onConfirm: () => void;
  onClose: () => void;
};

const toneStyles: Record<
  ConfirmDialogTone,
  { eyebrow: string; confirm: string; gradient: string }
> = {
  danger: {
    eyebrow: "text-red-200/70",
    confirm:
      "border-red-300/30 bg-red-500/18 text-red-100 hover:border-red-200/60 hover:bg-red-500/25",
    gradient: "from-transparent via-red-200/40 to-transparent"
  },
  warning: {
    eyebrow: "text-warning/80",
    confirm:
      "border-warning/35 bg-warning/15 text-warning hover:border-warning/50 hover:bg-warning/22",
    gradient: "from-transparent via-warning/35 to-transparent"
  },
  default: {
    eyebrow: "text-accent/80",
    confirm:
      "border-accent/35 bg-accent/15 text-[var(--accent-bright)] hover:border-accent/50 hover:bg-accent/22",
    gradient: "from-transparent via-accent/35 to-transparent"
  }
};

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  tone = "default",
  isPending = false,
  error,
  onConfirm,
  onClose
}: ConfirmDialogProps) {
  const [mounted, setMounted] = useState(false);
  const styles = toneStyles[tone];

  useEffect(() => {
    setMounted(true);
  }, []);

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

  if (!open || !mounted) {
    return null;
  }

  return createPortal(
    <div className="fixed inset-0 z-[140] flex items-center justify-center px-4">
      <button
        type="button"
        aria-label="Cancelar"
        onClick={onClose}
        disabled={isPending}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
      />
      <div
        role="alertdialog"
        aria-modal="true"
        className="relative w-full max-w-md overflow-hidden rounded-[2rem] border border-foreground/10 bg-[#111214] p-6 shadow-[0_30px_90px_rgba(0,0,0,0.58)]"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className={`pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r ${styles.gradient}`} />
        <p className={`text-[10px] font-black uppercase tracking-[0.28em] ${styles.eyebrow}`}>Confirmação</p>
        <h2 className="mt-3 font-display text-2xl font-black uppercase tracking-[0.12em] text-white">{title}</h2>
        <div className="mt-4 text-sm leading-6 text-white/55">{description}</div>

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
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            className={`rounded-full border px-5 py-3 text-xs font-black uppercase tracking-[0.12em] transition disabled:opacity-45 ${styles.confirm}`}
          >
            {isPending ? "Aguarde..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
