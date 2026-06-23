"use client";

import { DragOverlay, type DropAnimation } from "@dnd-kit/core";
import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

type CosplayDragOverlayProps = {
  children: ReactNode;
  dropAnimation?: DropAnimation | null;
  className?: string;
};

/**
 * DragOverlay portaled para document.body.
 * Ancestors com backdrop-filter/transform criam containing block e desalinham
 * position:fixed do dnd-kit — comum em painéis glass do cosplay hub.
 */
export function CosplayDragOverlay({
  children,
  dropAnimation = null,
  className
}: CosplayDragOverlayProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const overlay = (
    <DragOverlay dropAnimation={dropAnimation} className={className}>
      {children}
    </DragOverlay>
  );

  if (!mounted) {
    return overlay;
  }

  return createPortal(overlay, document.body);
}
