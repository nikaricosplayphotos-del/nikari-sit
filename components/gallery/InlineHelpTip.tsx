"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

type InlineHelpTipProps = {
  ariaLabel: string;
  title: string;
  children: ReactNode;
  className?: string;
  placement?: "above" | "below";
  /** Botão ? maior — melhor em telas de toque (login/signup). */
  touchFriendly?: boolean;
};

type TipPosition = {
  left: number;
  top?: number;
  bottom?: number;
  width: number;
};

export function InlineHelpTip({
  ariaLabel,
  title,
  children,
  className = "",
  placement = "above",
  touchFriendly = false
}: InlineHelpTipProps) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<TipPosition | null>(null);
  const panelId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;

    if (!trigger) {
      return;
    }

    const rect = trigger.getBoundingClientRect();
    const width = Math.min(touchFriendly ? 340 : 288, window.innerWidth - 24);
    const isNarrow = window.innerWidth < 640;

    let left = isNarrow
      ? Math.max(12, (window.innerWidth - width) / 2)
      : rect.right - width;
    left = Math.max(12, Math.min(left, window.innerWidth - width - 12));

    const spaceAbove = rect.top - 12;
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const preferBelow = placement === "below" || touchFriendly || isNarrow;
    const openBelow = preferBelow ? spaceBelow >= 120 || spaceBelow >= spaceAbove : spaceAbove < 120 && spaceBelow > spaceAbove;

    setPosition({
      left,
      width,
      ...(openBelow ? { top: rect.bottom + 8 } : { bottom: window.innerHeight - rect.top + 8 })
    });
  }, [placement, touchFriendly]);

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

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;

      if (triggerRef.current?.contains(target) || panelRef.current?.contains(target)) {
        return;
      }

      setOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const panel =
    open && position && typeof document !== "undefined"
      ? createPortal(
          <div
            ref={panelRef}
            id={panelId}
            role="tooltip"
            className="fixed z-[200] max-h-[min(70dvh,28rem)] overflow-y-auto overscroll-contain rounded-xl border border-foreground/10 bg-surface-elevated/96 px-3.5 py-3 text-left shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-md"
            style={{
              left: position.left,
              width: position.width,
              top: position.top,
              bottom: position.bottom
            }}
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-foreground/72">{title}</p>
            <div className="mt-2 text-xs leading-relaxed text-foreground/62">{children}</div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <div className={`relative inline-flex shrink-0 items-center ${className}`.trim()}>
        <button
          ref={triggerRef}
          type="button"
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          aria-label={ariaLabel}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            setOpen((current) => !current);
          }}
          className={`inline-flex shrink-0 items-center justify-center rounded-full border font-black leading-none transition active:scale-95 ${
            open
              ? "border-accent/45 bg-accent/20 text-accent"
              : "border-foreground/15 bg-foreground/[0.04] text-foreground/55 hover:border-foreground/25 hover:text-foreground/78"
          } ${touchFriendly ? "h-10 w-10 text-sm sm:h-5 sm:w-5 sm:text-[11px]" : "h-5 w-5 text-[11px]"}`}
        >
          ?
        </button>
      </div>
      {panel}
    </>
  );
}
