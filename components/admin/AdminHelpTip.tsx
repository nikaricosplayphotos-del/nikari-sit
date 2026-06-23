"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

type AdminHelpTipProps = {
  title: string;
  children: ReactNode;
};

type TipPosition = {
  left: number;
  top?: number;
  bottom?: number;
  width: number;
};

export function AdminHelpTip({ title, children }: AdminHelpTipProps) {
  const tipId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<TipPosition | null>(null);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;

    if (!trigger) {
      return;
    }

    const rect = trigger.getBoundingClientRect();
    const width = Math.min(288, window.innerWidth - 24);
    let left = rect.left + rect.width / 2 - width / 2;
    left = Math.max(12, Math.min(left, window.innerWidth - width - 12));

    const spaceAbove = rect.top - 12;
    const openUpward = spaceAbove >= 140;

    setPosition({
      left,
      width,
      ...(openUpward ? { bottom: window.innerHeight - rect.top + 8 } : { top: rect.bottom + 8 })
    });
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) {
      return;
    }

    function handlePointerDown(event: MouseEvent | TouchEvent) {
      const target = event.target as Node;

      if (triggerRef.current?.contains(target) || panelRef.current?.contains(target)) {
        return;
      }

      setOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
    };
  }, [open]);

  function toggleOpen(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    setOpen((current) => !current);
  }

  const panel =
    open && position && typeof document !== "undefined"
      ? createPortal(
          <div
            ref={panelRef}
            id={tipId}
            role="tooltip"
            className="fixed z-[200] rounded-xl border border-foreground/10 bg-surface-elevated p-3.5 text-left shadow-[0_18px_50px_rgba(0,0,0,0.55)]"
            style={{
              left: position.left,
              width: position.width,
              top: position.top,
              bottom: position.bottom
            }}
          >
            <p className="text-xs font-semibold text-[var(--accent-bright)]">{title}</p>
            <div className="mt-2 space-y-2 text-xs leading-relaxed text-foreground/62">{children}</div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={`Ajuda: ${title}`}
        aria-expanded={open}
        aria-controls={open ? tipId : undefined}
        onClick={toggleOpen}
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-black transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
          open
            ? "border-accent/50 bg-accent/20 text-[var(--accent-bright)]"
            : "border-foreground/20 bg-foreground/[0.06] text-foreground/55 hover:border-accent/40 hover:bg-accent/12 hover:text-[var(--accent-bright)]"
        }`}
      >
        ?
      </button>
      {panel}
    </>
  );
}
