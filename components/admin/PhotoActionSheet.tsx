"use client";

import { createPortal } from "react-dom";
import { useEffect, useState, type ReactNode } from "react";

type PhotoActionSheetProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
};

export function PhotoActionSheet({ open, title, onClose, children }: PhotoActionSheetProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  if (!open || !mounted) {
    return null;
  }

  return createPortal(
    <div className="fixed inset-0 z-[110] lg:hidden" data-admin-overlay>
      <button type="button" aria-label="Fechar painel" onClick={onClose} className="absolute inset-0 bg-black/80" />

      <section className="absolute inset-x-0 bottom-0 max-h-[min(88dvh,720px)] overflow-y-auto rounded-t-[1.75rem] border border-foreground/10 bg-gradient-to-b from-surface-elevated to-background p-5 shadow-[0_-24px_80px_rgba(0,0,0,0.55)]">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-foreground/15" />
        <div className="mb-5 flex items-start justify-between gap-3 border-b border-foreground/[0.06] pb-4">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--accent-bright)]">Gerenciar foto</p>
            <h3 className="mt-1 truncate font-display text-lg font-black text-foreground">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-foreground/10 bg-foreground/[0.03] text-foreground/55 transition hover:border-foreground/20 hover:text-foreground"
            aria-label="Fechar"
          >
            ×
          </button>
        </div>
        {children}
      </section>
    </div>,
    document.body
  );
}
