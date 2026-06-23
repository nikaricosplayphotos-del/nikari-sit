"use client";

import { useCallback, useEffect, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import { GripVertical, Trash2 } from "lucide-react";
import type { CosplayAnnotationStroke } from "@/lib/cosplay/types";
import { DEFAULT_PIN_COLOR, formatPinNumber, PIN_COLORS } from "@/lib/cosplay/visualStudy";
import { type ImageSurfaceSize } from "@/lib/cosplay/imageSurfaceCoords";
import { cosplayInputClass } from "../cosplayUi";

const POPUP_WIDTH = 208;
const POPUP_ESTIMATED_HEIGHT = 248;
const EDGE_PADDING = 8;

type PopupPlacement = {
  vertical: "above" | "below";
  horizontal: "center" | "left" | "right";
};

export function computePinPopupPlacement(
  anchorX: number,
  anchorY: number,
  containerWidth: number,
  containerHeight: number,
  popupWidth = POPUP_WIDTH,
  popupHeight = POPUP_ESTIMATED_HEIGHT
): PopupPlacement {
  const spaceBelow = containerHeight - anchorY;
  const spaceAbove = anchorY;
  const vertical =
    spaceBelow >= popupHeight + 12 || spaceBelow >= spaceAbove ? "below" : "above";

  let horizontal: PopupPlacement["horizontal"] = "center";
  if (anchorX + popupWidth / 2 > containerWidth - EDGE_PADDING) {
    horizontal = "right";
  } else if (anchorX - popupWidth / 2 < EDGE_PADDING) {
    horizontal = "left";
  }

  return { vertical, horizontal };
}

function fixedPlacementStyle(
  anchorClientX: number,
  anchorClientY: number,
  placement: PopupPlacement
) {
  const margin = 8;
  const viewportWidth = typeof window !== "undefined" ? window.innerWidth : POPUP_WIDTH;
  const viewportHeight = typeof window !== "undefined" ? window.innerHeight : POPUP_ESTIMATED_HEIGHT;

  let left =
    placement.horizontal === "center"
      ? anchorClientX
      : placement.horizontal === "left"
        ? Math.max(EDGE_PADDING, anchorClientX - POPUP_WIDTH / 2)
        : Math.min(viewportWidth - POPUP_WIDTH - EDGE_PADDING, anchorClientX - POPUP_WIDTH / 2);

  if (placement.horizontal === "center") {
    left = Math.min(Math.max(POPUP_WIDTH / 2 + EDGE_PADDING, left), viewportWidth - POPUP_WIDTH / 2 - EDGE_PADDING);
  }

  const top =
    placement.vertical === "below"
      ? Math.min(anchorClientY + margin, viewportHeight - POPUP_ESTIMATED_HEIGHT - EDGE_PADDING)
      : Math.max(EDGE_PADDING, anchorClientY - margin - POPUP_ESTIMATED_HEIGHT);

  const transform =
    placement.horizontal === "center"
      ? placement.vertical === "below"
        ? "translateX(-50%)"
        : "translate(-50%, 0)"
      : placement.vertical === "below"
        ? undefined
        : "translateY(0)";

  return {
    left,
    top,
    transform
  } as const;
}

type VisualStudyPinEditorPopoverProps = {
  pin: CosplayAnnotationStroke;
  anchorX: number;
  anchorY: number;
  surface: ImageSurfaceSize;
  surfaceElementRef: RefObject<HTMLDivElement | null>;
  moveMode: boolean;
  onClose: () => void;
  onUpdatePin: (strokeId: string, patch: Partial<CosplayAnnotationStroke>) => void;
  onDeletePin: (strokeId: string) => void;
  onStartMove: () => void;
};

export function VisualStudyPinEditorPopover({
  pin,
  anchorX,
  anchorY,
  surface,
  surfaceElementRef,
  moveMode,
  onClose,
  onUpdatePin,
  onDeletePin,
  onStartMove
}: VisualStudyPinEditorPopoverProps) {
  const [mounted, setMounted] = useState(false);
  const [draftNote, setDraftNote] = useState(pin.note ?? pin.text ?? "");
  const [draftColor, setDraftColor] = useState(pin.color || DEFAULT_PIN_COLOR);
  const [anchorClient, setAnchorClient] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setDraftNote(pin.note ?? pin.text ?? "");
    setDraftColor(pin.color || DEFAULT_PIN_COLOR);
  }, [pin]);

  useEffect(() => {
    function updateAnchor() {
      const element = surfaceElementRef.current;
      if (!element || surface.width <= 1 || surface.height <= 1) {
        setAnchorClient(null);
        return;
      }

      const rect = element.getBoundingClientRect();
      setAnchorClient({
        x: rect.left + (anchorX / surface.width) * rect.width,
        y: rect.top + (anchorY / surface.height) * rect.height
      });
    }

    updateAnchor();
    window.addEventListener("scroll", updateAnchor, true);
    window.addEventListener("resize", updateAnchor);
    return () => {
      window.removeEventListener("scroll", updateAnchor, true);
      window.removeEventListener("resize", updateAnchor);
    };
  }, [anchorX, anchorY, surface.height, surface.width, surfaceElementRef]);

  const savePin = useCallback(() => {
    onUpdatePin(pin.id, {
      note: draftNote.trim() || undefined,
      text: undefined,
      color: draftColor
    });
    onClose();
  }, [draftColor, draftNote, onClose, onUpdatePin, pin.id]);

  const deletePin = useCallback(() => {
    onDeletePin(pin.id);
    onClose();
  }, [onClose, onDeletePin, pin.id]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Delete") return;
      event.preventDefault();
      deletePin();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [deletePin]);

  const placement = computePinPopupPlacement(anchorX, anchorY, surface.width, surface.height);

  if (!mounted || !anchorClient) {
    return null;
  }

  const popupStyle = fixedPlacementStyle(anchorClient.x, anchorClient.y, placement);

  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-[130]" aria-hidden={false}>
      <button
        type="button"
        aria-label="Fechar editor de pin"
        className="pointer-events-auto absolute inset-0 cursor-default bg-transparent"
        onClick={onClose}
      />
      <div
        className="pointer-events-auto fixed w-52 max-h-[min(16rem,calc(100dvh-1rem))] overflow-y-auto rounded-xl border border-foreground/12 bg-[color-mix(in_srgb,var(--surface-elevated)_98%,transparent)] p-2.5 shadow-2xl backdrop-blur-md"
        style={popupStyle}
        onPointerDown={(event) => event.stopPropagation()}
      >
        <p className="text-[10px] font-semibold text-foreground/90">
          Pin {formatPinNumber(pin.pinNumber ?? 1)}
        </p>
        <textarea
          className={`${cosplayInputClass} mt-1.5 max-h-20 min-h-[3rem] resize-none text-xs`}
          placeholder="Descreva a observação…"
          value={draftNote}
          onChange={(event) => setDraftNote(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              savePin();
            }
          }}
          autoFocus
        />
        <p className="mt-2 text-[9px] font-medium uppercase tracking-wider text-foreground/40">Cor</p>
        <div className="mt-1 flex gap-1">
          {PIN_COLORS.map((swatch) => (
            <button
              key={swatch.id}
              type="button"
              aria-label={swatch.label}
              onClick={() => setDraftColor(swatch.value)}
              className={`h-5 w-5 rounded-full ring-1 ring-foreground/20 transition hover:scale-105 ${
                draftColor === swatch.value ? "ring-2 ring-[#ffb7d5]" : ""
              }`}
              style={{ backgroundColor: swatch.value }}
            />
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-1">
          <button
            type="button"
            className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-foreground/8 px-1.5 py-0.5 text-[9px] text-foreground/75 hover:bg-foreground/12"
            onClick={onStartMove}
          >
            <GripVertical className="h-3 w-3" />
            Mover
          </button>
          <button
            type="button"
            className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-error/15 px-1.5 py-0.5 text-[9px] text-error hover:bg-error/25"
            onClick={() => {
              deletePin();
            }}
          >
            <Trash2 className="h-3 w-3" />
            Excluir
          </button>
        </div>
        <div className="mt-2 flex justify-end gap-1">
          <button
            type="button"
            className="cursor-pointer rounded-md px-2 py-0.5 text-[9px] text-foreground/55 hover:bg-foreground/8"
            onClick={onClose}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="cursor-pointer rounded-md border border-[#ffb7d5]/45 bg-[#ffb7d5]/20 px-2 py-0.5 text-[9px] text-[#ffd6e7]"
            onClick={savePin}
          >
            Salvar
          </button>
        </div>
        {moveMode ? (
          <p className="mt-1.5 text-[8px] text-[#ffb7d5]/80">Arraste o pin para reposicionar.</p>
        ) : null}
      </div>
    </div>,
    document.body
  );
}

export function computePinTooltipPlacement(
  anchorX: number,
  anchorY: number,
  containerWidth: number,
  containerHeight: number
): "above" | "below" {
  void anchorX;
  void containerWidth;
  const spaceBelow = containerHeight - anchorY;
  return spaceBelow >= 40 ? "below" : "above";
}
