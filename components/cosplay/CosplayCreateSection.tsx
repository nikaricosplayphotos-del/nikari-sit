"use client";

import { useState, type ReactNode } from "react";
import { cosplayButtonClass, cosplayWorkspaceSurfaceClass } from "./cosplayUi";

type CosplayCreateSectionProps = {
  label?: string;
  cancelLabel?: string;
  className?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: (close: () => void) => ReactNode;
};

/** Formulário de criação recolhido — expande só ao clicar em Criar. */
export function CosplayCreateSection({
  label = "Criar",
  cancelLabel = "Cancelar",
  className,
  open: openProp,
  onOpenChange,
  children
}: CosplayCreateSectionProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = openProp !== undefined;
  const open = isControlled ? openProp : internalOpen;

  function setOpen(next: boolean) {
    if (isControlled) {
      onOpenChange?.(next);
    } else {
      setInternalOpen(next);
    }
  }

  function close() {
    setOpen(false);
  }

  if (!open) {
    return (
      <div className={className}>
        <button type="button" className={cosplayButtonClass} onClick={() => setOpen(true)}>
          {label}
        </button>
      </div>
    );
  }

  return (
    <div className={`${cosplayWorkspaceSurfaceClass} !p-3 sm:!p-4 ${className ?? ""}`}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#ffb7d5]/80">{label}</p>
        <button type="button" className="text-xs text-foreground/45 transition hover:text-foreground/75" onClick={close}>
          {cancelLabel}
        </button>
      </div>
      {children(close)}
    </div>
  );
}
