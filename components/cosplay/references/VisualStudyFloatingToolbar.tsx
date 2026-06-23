"use client";

import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type ReactNode } from "react";
import {
  Brush,
  Eraser,
  Eye,
  EyeOff,
  MapPin,
  Pipette,
  RotateCcw,
  Trash2
} from "lucide-react";
import type { VisualStudyTool } from "../ImageAnnotationCanvas";

const QUICK_COLORS = ["#ff4d8d", "#ffb7d5", "#ffffff", "#ffd27a", "#7ee787", "#79c0ff", "#1a1a1f"] as const;

const LINE_PRESETS = [
  { value: 1, label: "Fina" },
  { value: 3, label: "Média" },
  { value: 6, label: "Grossa" }
] as const;

function ToolbarIconButton({
  label,
  active,
  danger,
  onClick,
  children
}: {
  label: string;
  active?: boolean;
  danger?: boolean;
  onClick: (event: ReactMouseEvent<HTMLButtonElement>) => void;
  children: ReactNode;
}) {
  return (
    <div className="group/tip relative">
      <button
        type="button"
        aria-label={label}
        onPointerDown={(event) => event.stopPropagation()}
        onClick={onClick}
        className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg transition max-sm:h-11 max-sm:w-11 ${
          active
            ? "bg-[#ffb7d5]/20 text-[#ffb7d5] ring-1 ring-[#ffb7d5]/35"
            : danger
              ? "text-foreground/60 hover:bg-foreground/10 hover:text-error"
              : "text-foreground/60 hover:bg-foreground/10 hover:text-foreground/90"
        }`}
      >
        {children}
      </button>
      <span className="pointer-events-none absolute right-[calc(100%+0.5rem)] top-1/2 z-50 hidden -translate-y-1/2 whitespace-nowrap rounded-md border border-foreground/10 bg-[color-mix(in_srgb,var(--surface-elevated)_95%,transparent)] px-2 py-1 text-[10px] text-foreground/85 opacity-0 shadow-lg backdrop-blur-sm transition group-hover/tip:opacity-100 sm:block">
        {label}
      </span>
    </div>
  );
}

type VisualStudyFloatingToolbarProps = {
  tool: VisualStudyTool;
  onToolChange: (tool: VisualStudyTool) => void;
  onDeselectTool: () => void;
  color: string;
  onColorChange: (color: string) => void;
  lineWidth: number;
  onLineWidthChange: (value: number) => void;
  overlaysVisible: boolean;
  onToggleOverlays: () => void;
  onClearCanvas: () => void;
  onResetView: () => void;
  onEyedropper: () => void;
};

export function VisualStudyFloatingToolbar({
  tool,
  onToolChange,
  color,
  onColorChange,
  lineWidth,
  onLineWidthChange,
  overlaysVisible,
  onToggleOverlays,
  onClearCanvas,
  onResetView,
  onEyedropper,
  onDeselectTool
}: VisualStudyFloatingToolbarProps) {
  const [brushOpen, setBrushOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  function runAction(event: ReactMouseEvent<HTMLButtonElement>, action: () => void) {
    event.stopPropagation();
    onDeselectTool();
    action();
  }

  useEffect(() => {
    if (tool !== "freehand") {
      setBrushOpen(false);
    }
  }, [tool]);

  useEffect(() => {
    if (!brushOpen) return;

    function handlePointerDown(event: MouseEvent) {
      if (popoverRef.current?.contains(event.target as Node)) return;
      setBrushOpen(false);
    }

    window.addEventListener("mousedown", handlePointerDown);
    return () => window.removeEventListener("mousedown", handlePointerDown);
  }, [brushOpen]);

  return (
    <div className="pointer-events-auto absolute right-3 top-1/2 z-[18] flex -translate-y-1/2 flex-col gap-1 rounded-xl border border-foreground/10 bg-[color-mix(in_srgb,var(--surface-elevated)_85%,transparent)] p-1.5 shadow-[0_8px_32px_rgba(0,0,0,0.45),0_0_24px_rgba(255,77,141,0.08)] backdrop-blur-md max-sm:bottom-3 max-sm:left-1/2 max-sm:right-auto max-sm:top-auto max-sm:max-w-[calc(100vw-1.5rem)] max-sm:-translate-x-1/2 max-sm:translate-y-0 max-sm:flex-row max-sm:flex-wrap max-sm:justify-center">
      <div className="relative" ref={popoverRef}>
        <div className="relative">
          <ToolbarIconButton
            label="Pincel"
            active={tool === "freehand"}
            onClick={() => {
              if (tool === "freehand") {
                onDeselectTool();
                setBrushOpen(false);
              } else {
                onToolChange("freehand");
                setBrushOpen(true);
              }
            }}
          >
            <Brush className="h-4 w-4" strokeWidth={1.75} />
          </ToolbarIconButton>
          <span
            className="pointer-events-none absolute bottom-1 right-1 h-2 w-2 rounded-full ring-1 ring-black/40"
            style={{ backgroundColor: color }}
            aria-hidden
          />
        </div>

        {brushOpen ? (
          <div className="absolute right-full top-0 z-50 mr-2 w-44 rounded-xl border border-foreground/10 bg-[color-mix(in_srgb,var(--surface-elevated)_95%,transparent)] p-3 shadow-xl backdrop-blur-md max-sm:bottom-full max-sm:left-1/2 max-sm:right-auto max-sm:top-auto max-sm:mb-2 max-sm:mr-0 max-sm:-translate-x-1/2">
            <p className="mb-2 text-[10px] font-medium uppercase tracking-wider text-foreground/40">Espessura</p>
            <div className="mb-3 flex gap-1">
              {LINE_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => onLineWidthChange(preset.value)}
                  className={`flex-1 rounded-md py-1 text-[10px] ${
                    lineWidth === preset.value
                      ? "bg-[#ffb7d5]/20 text-[#ffb7d5]"
                      : "bg-foreground/5 text-foreground/55 hover:bg-foreground/10"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <p className="mb-2 text-[10px] font-medium uppercase tracking-wider text-foreground/40">Cor</p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_COLORS.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  aria-label={swatch}
                  onClick={() => onColorChange(swatch)}
                  className={`h-6 w-6 rounded-md ring-1 ring-foreground/15 transition hover:scale-105 ${
                    color === swatch ? "ring-2 ring-[#ffb7d5]" : ""
                  }`}
                  style={{ backgroundColor: swatch }}
                />
              ))}
            </div>
            <label className="mt-2 flex items-center gap-2 text-[10px] text-foreground/50">
              Custom
              <input
                type="color"
                value={color}
                onChange={(event) => onColorChange(event.target.value)}
                className="h-6 w-8 cursor-pointer rounded border-0 bg-transparent p-0"
              />
            </label>
          </div>
        ) : null}
      </div>

      <ToolbarIconButton
        label="Borracha"
        active={tool === "eraser"}
        onClick={() => {
          setBrushOpen(false);
          if (tool === "eraser") {
            onDeselectTool();
          } else {
            onToolChange("eraser");
          }
        }}
      >
        <Eraser className="h-4 w-4" strokeWidth={1.75} />
      </ToolbarIconButton>

      <ToolbarIconButton
        label="Pin"
        active={tool === "pin"}
        onClick={() => {
          setBrushOpen(false);
          if (tool === "pin") {
            onDeselectTool();
          } else {
            onToolChange("pin");
          }
        }}
      >
        <MapPin className="h-4 w-4" strokeWidth={1.75} />
      </ToolbarIconButton>

      <ToolbarIconButton label="Conta-gotas" onClick={(event) => runAction(event, onEyedropper)}>
        <Pipette className="h-4 w-4" strokeWidth={1.75} />
      </ToolbarIconButton>

      <div className="my-0.5 h-px bg-foreground/10" />

      <ToolbarIconButton
        label={overlaysVisible ? "Ocultar desenhos e anotações" : "Mostrar desenhos e anotações"}
        onClick={(event) => runAction(event, onToggleOverlays)}
      >
        {overlaysVisible ? (
          <Eye className="h-4 w-4" strokeWidth={1.75} />
        ) : (
          <EyeOff className="h-4 w-4 text-foreground/35" strokeWidth={1.75} />
        )}
      </ToolbarIconButton>

      <ToolbarIconButton
        label="Resetar visualização"
        onClick={(event) => runAction(event, onResetView)}
      >
        <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
      </ToolbarIconButton>

      <ToolbarIconButton
        label="Limpar referência ativa"
        danger
        onClick={(event) => runAction(event, onClearCanvas)}
      >
        <Trash2 className="h-4 w-4" strokeWidth={1.75} />
      </ToolbarIconButton>
    </div>
  );
}

export async function openSystemEyedropper(): Promise<string | null> {
  if (typeof window === "undefined") return null;

  type EyeDropperWindow = Window & {
    EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> };
  };

  const EyeDropperCtor = (window as EyeDropperWindow).EyeDropper;
  if (!EyeDropperCtor) return null;

  try {
    const dropper = new EyeDropperCtor();
    const result = await dropper.open();
    return result.sRGBHex;
  } catch {
    return null;
  }
}
