"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cosplayInputClass } from "./cosplayUi";

export type CosplaySelectOption<T extends string = string> = {
  value: T;
  label: string;
};

type CosplaySelectProps<T extends string> = {
  value: T;
  onChange: (value: T) => void;
  options: readonly CosplaySelectOption<T>[];
  className?: string;
  "aria-label"?: string;
};

type MenuPosition = {
  left: number;
  top: number;
  width: number;
};

export function CosplaySelect<T extends string>({
  value,
  onChange,
  options,
  className,
  "aria-label": ariaLabel
}: CosplaySelectProps<T>) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<MenuPosition | null>(null);

  const selected = options.find((option) => option.value === value) ?? options[0];

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const width = rect.width;
    let left = rect.left;
    left = Math.max(12, Math.min(left, window.innerWidth - width - 12));

    setPosition({
      left,
      top: rect.bottom + 6,
      width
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
      if (rootRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  function selectValue(nextValue: T) {
    onChange(nextValue);
    setOpen(false);
  }

  const menu =
    open && position && typeof document !== "undefined"
      ? createPortal(
          <ul
            ref={menuRef}
            id={listId}
            role="listbox"
            aria-label={ariaLabel}
            className="fixed z-[220] max-h-52 overflow-y-auto rounded-xl border border-[#ffb7d5]/22 bg-[#1a0f18]/98 p-1 shadow-[0_18px_50px_rgba(0,0,0,0.55),0_0_24px_rgba(244,114,182,0.1)] backdrop-blur-xl"
            style={{ left: position.left, top: position.top, width: position.width }}
          >
            {options.map((option) => {
              const isActive = option.value === value;

              return (
                <li key={option.value} role="presentation">
                  <button
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    onClick={() => selectValue(option.value)}
                    className={`w-full rounded-lg px-3 py-2 text-left text-sm transition ${
                      isActive
                        ? "bg-[#ffb7d5]/18 text-[#ffb7d5]"
                        : "text-foreground/78 hover:bg-[#ffb7d5]/8 hover:text-[#ffd6e7]"
                    }`}
                  >
                    {option.label}
                  </button>
                </li>
              );
            })}
          </ul>,
          document.body
        )
      : null;

  return (
    <div ref={rootRef} className={className}>
      <button
        ref={triggerRef}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => setOpen((current) => !current)}
        className={`${cosplayInputClass} flex items-center justify-between gap-3 text-left ${
          open ? "border-[#ffb7d5]/45" : ""
        }`}
      >
        <span className="min-w-0 truncate">{selected?.label ?? "Selecionar"}</span>
        <span className={`shrink-0 text-[#ffb7d5]/55 transition ${open ? "rotate-180" : ""}`} aria-hidden>
          ▾
        </span>
      </button>
      {menu}
    </div>
  );
}
