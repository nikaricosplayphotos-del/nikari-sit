"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import type { CosplayAnnotationStroke } from "@/lib/cosplay/types";
import {
  clientToImageSurface,
  imageSurfaceAnchorStyle,
  type ImageSurfaceSize
} from "@/lib/cosplay/imageSurfaceCoords";
import { DEFAULT_PIN_COLOR, formatPinNumber } from "@/lib/cosplay/visualStudy";
import { computePinTooltipPlacement } from "./VisualStudyPinEditorPopover";

type VisualStudyPinLayerProps = {
  pins: CosplayAnnotationStroke[];
  surface: ImageSurfaceSize;
  surfaceElementRef: RefObject<HTMLDivElement | null>;
  interactive: boolean;
  highlightedPinId: string | null;
  editingPinId: string | null;
  movePinId: string | null;
  onMovePinIdChange: (pinId: string | null) => void;
  onOpenPin: (stroke: CosplayAnnotationStroke) => void;
  onMovePin: (strokeId: string, x: number, y: number) => void;
  onMovePinStart: (strokeId: string) => void;
  onMovePinComplete: (strokeId: string) => void;
};

export function VisualStudyPinLayer({
  pins,
  surface,
  surfaceElementRef,
  interactive,
  highlightedPinId,
  editingPinId,
  movePinId,
  onMovePinIdChange,
  onOpenPin,
  onMovePin,
  onMovePinStart,
  onMovePinComplete
}: VisualStudyPinLayerProps) {
  const [hoveredPinId, setHoveredPinId] = useState<string | null>(null);
  const dragCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      dragCleanupRef.current?.();
    };
  }, []);

  function startPinDrag(pin: CosplayAnnotationStroke, event: React.PointerEvent) {
    event.stopPropagation();
    event.preventDefault();

    const element = surfaceElementRef.current;
    if (!element) return;

    dragCleanupRef.current?.();
    onMovePinStart(pin.id);

    function handleMove(moveEvent: PointerEvent) {
      const current = surfaceElementRef.current;
      if (!current) return;
      const rect = current.getBoundingClientRect();
      const { x, y } = clientToImageSurface(moveEvent.clientX, moveEvent.clientY, rect, surface);
      onMovePin(pin.id, x, y);
    }

    function handleUp() {
      dragCleanupRef.current?.();
      dragCleanupRef.current = null;
      onMovePinComplete(pin.id);
      onMovePinIdChange(null);
    }

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleUp);

    dragCleanupRef.current = () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleUp);
    };

    onMovePinIdChange(pin.id);
  }

  if (surface.width <= 1 && surface.height <= 1) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-[15] overflow-hidden">
      {pins.map((pin) => {
        const [x = 0, y = 0] = pin.points;
        const anchorStyle = imageSurfaceAnchorStyle(x, y, surface);
        const isHighlighted = highlightedPinId === pin.id;
        const isHovered = hoveredPinId === pin.id;
        const isEditing = editingPinId === pin.id;
        const isMoving = movePinId === pin.id;
        const pinColor = pin.color || DEFAULT_PIN_COLOR;
        const note = pin.note?.trim() || pin.text?.trim() || "";
        const tooltipPlacement = computePinTooltipPlacement(x, y, surface.width, surface.height);

        return (
          <div
            key={pin.id}
            className="absolute [transform-box:fill-box] [transform-origin:center_center]"
            style={anchorStyle}
          >
            {isHovered && note && !isEditing ? (
              <div
                className={`pointer-events-none absolute left-1/2 z-30 max-w-[10rem] -translate-x-1/2 rounded-md border border-foreground/12 bg-[color-mix(in_srgb,var(--surface-elevated)_95%,transparent)] px-2 py-1 text-[9px] leading-snug text-foreground/85 shadow-xl backdrop-blur-md ${
                  tooltipPlacement === "above" ? "bottom-full mb-1.5" : "top-full mt-1.5"
                }`}
              >
                {note}
              </div>
            ) : null}

            <button
              type="button"
              aria-label={`Pin ${pin.pinNumber ?? ""}`}
              disabled={!interactive && !isMoving}
              onMouseEnter={() => setHoveredPinId(pin.id)}
              onMouseLeave={() => setHoveredPinId((current) => (current === pin.id ? null : current))}
              onPointerDown={(event) => {
                if (movePinId === pin.id) {
                  startPinDrag(pin, event);
                  return;
                }
                if (!interactive) return;
                event.stopPropagation();
              }}
              onClick={(event) => {
                event.stopPropagation();
                if (!interactive || movePinId === pin.id) return;
                onOpenPin(pin);
              }}
              className={`pointer-events-auto box-border flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/80 p-0 text-[7px] font-bold leading-none text-white shadow-sm transition-[box-shadow,opacity] ${
                isHighlighted
                  ? "animate-pulse ring-2 ring-[#ffb7d5] ring-offset-0"
                  : isEditing || isMoving
                    ? "ring-1 ring-white/70 ring-offset-0"
                    : "hover:opacity-90"
              }`}
              style={{ backgroundColor: pinColor }}
            >
              {formatPinNumber(pin.pinNumber ?? 1)}
            </button>
          </div>
        );
      })}
    </div>
  );
}
