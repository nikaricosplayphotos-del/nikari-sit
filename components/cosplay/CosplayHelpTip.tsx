"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

type HelpTipVariant = "dark" | "spirit-blossom" | "subtle";

type CosplayHelpTipProps = {
  title: string;
  children: ReactNode;
  variant?: HelpTipVariant;
  trigger?: "click" | "hover" | "both";
};

const helpTipStyles = {
  dark: {
    triggerClosed:
      "border-foreground/20 bg-foreground/[0.06] text-foreground/55 hover:border-[#ffb7d5]/40 hover:bg-[#ffb7d5]/10 hover:text-[#ffb7d5]",
    triggerOpen: "border-[#ffb7d5]/50 bg-[#ffb7d5]/15 text-[#ffb7d5]",
    focusRing: "focus-visible:ring-[#ffb7d5]/40",
    panel:
      "border-[#ffb7d5]/25 bg-[#1a0f18]/95 shadow-[0_18px_50px_rgba(0,0,0,0.55)]",
    panelTitle: "text-[#ffb7d5]",
    panelBody: "text-foreground/70"
  },
  subtle: {
    triggerClosed:
      "h-5 w-5 border-transparent bg-transparent text-[11px] text-foreground/30 hover:bg-foreground/6 hover:text-foreground/55",
    triggerOpen: "h-5 w-5 border-foreground/15 bg-foreground/8 text-foreground/65",
    focusRing: "focus-visible:ring-foreground/20",
    panel:
      "border-foreground/12 bg-[color-mix(in_srgb,var(--surface-elevated)_96%,transparent)] shadow-[0_16px_40px_rgba(0,0,0,0.5)]",
    panelTitle: "text-foreground/85",
    panelBody: "text-foreground/60"
  },
  "spirit-blossom": {
    triggerClosed:
      "border-[#ffb7d5]/45 bg-[#ffb7d5]/16 text-[#d9468f] shadow-[0_0_12px_rgba(244,114,182,0.14)] hover:border-[#ffb7d5]/65 hover:bg-[#ffb7d5]/24 hover:text-[#a83272]",
    triggerOpen:
      "border-[#ffb7d5]/70 bg-[#ffb7d5]/28 text-[#9d2468] shadow-[0_0_16px_rgba(244,114,182,0.22)]",
    focusRing: "focus-visible:ring-[#ffb7d5]/50",
    panel:
      "border-[#ffb7d5]/35 bg-[linear-gradient(165deg,rgba(45,16,48,0.98)_0%,rgba(59,21,72,0.96)_45%,rgba(37,16,52,0.98)_100%)] shadow-[0_18px_50px_rgba(0,0,0,0.55),0_0_28px_rgba(244,114,182,0.12)]",
    panelTitle: "text-[#ffb7d5]",
    panelBody: "text-[#ffd6e7]/82"
  }
} as const;

type TipPosition = {
  left: number;
  top?: number;
  bottom?: number;
  width: number;
};

/** Tooltip de ajuda contextual (?). */
export function CosplayHelpTip({
  title,
  children,
  variant = "dark",
  trigger = "click"
}: CosplayHelpTipProps) {
  const styles = helpTipStyles[variant];
  const tipId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const hoverTimerRef = useRef<number | null>(null);
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [position, setPosition] = useState<TipPosition | null>(null);
  const isSubtle = variant === "subtle";

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const width = Math.min(300, window.innerWidth - 24);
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
    if (!open) return;
    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, { capture: true, passive: true });
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent | TouchEvent) {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target) || panelRef.current?.contains(target)) return;
      setPinned(false);
      setOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
    };
  }, [open]);

  function clearHoverTimer() {
    if (hoverTimerRef.current != null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  }

  function handleEnter() {
    if (trigger !== "hover" && trigger !== "both") return;
    clearHoverTimer();
    setOpen(true);
  }

  function handleLeave() {
    if (trigger === "hover") {
      clearHoverTimer();
      hoverTimerRef.current = window.setTimeout(() => setOpen(false), 120);
      return;
    }

    if (trigger === "both" && !pinned) {
      clearHoverTimer();
      hoverTimerRef.current = window.setTimeout(() => setOpen(false), 120);
    }
  }

  useEffect(() => {
    return () => {
      clearHoverTimer();
    };
  }, []);

  const panel =
    open && position && typeof document !== "undefined"
      ? createPortal(
          <div
            ref={panelRef}
            id={tipId}
            role="tooltip"
            onMouseEnter={handleEnter}
            onMouseLeave={handleLeave}
            className={`fixed z-[200] rounded-xl border p-3.5 text-left backdrop-blur-sm max-sm:max-w-[calc(100vw-1.5rem)] ${styles.panel}`}
            style={{ left: position.left, width: position.width, top: position.top, bottom: position.bottom }}
          >
            <p className={`text-xs font-semibold ${styles.panelTitle}`}>{title}</p>
            <div className={`mt-2 space-y-2 text-xs leading-relaxed ${styles.panelBody}`}>{children}</div>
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
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        onClick={(event) => {
          if (trigger !== "click" && trigger !== "both") return;
          event.preventDefault();
          event.stopPropagation();
          setOpen((current) => {
            const next = !current;
            if (trigger === "both") {
              setPinned(next);
            }
            return next;
          });
        }}
        className={`flex shrink-0 items-center justify-center rounded-full border font-medium transition focus-visible:outline-none focus-visible:ring-2 ${
          isSubtle ? "" : "h-6 w-6 text-[11px] font-black"
        } ${styles.focusRing} ${open ? styles.triggerOpen : styles.triggerClosed}`}
      >
        ?
      </button>
      {panel}
    </>
  );
}

export function CosplaySectionHeading({
  title,
  helpTitle,
  helpContent,
  action,
  helpVariant = "spirit-blossom",
  helpTrigger = "both"
}: {
  title: string;
  helpTitle?: string;
  helpContent?: ReactNode;
  action?: ReactNode;
  helpVariant?: HelpTipVariant;
  helpTrigger?: "click" | "hover" | "both";
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        <h2 className="text-base font-semibold sm:text-lg">{title}</h2>
        {helpTitle && helpContent ? (
          <CosplayHelpTip title={helpTitle} variant={helpVariant} trigger={helpTrigger}>
            {helpContent}
          </CosplayHelpTip>
        ) : null}
      </div>
      {action}
    </div>
  );
}
