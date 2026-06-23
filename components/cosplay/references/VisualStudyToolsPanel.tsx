"use client";

import { ANNOTATION_TOOLS, type AnnotationTool } from "../ImageAnnotationCanvas";
import { CosplaySelect } from "../CosplaySelect";
import { cosplayButtonClass } from "../cosplayUi";

const LINE_WIDTH_OPTIONS = [
  { value: "1", label: "Fina" },
  { value: "3", label: "Média" },
  { value: "6", label: "Grossa" }
] as const;

const TOOL_OPTIONS = ANNOTATION_TOOLS.map((item) => ({
  value: item.id,
  label: item.label
}));

type LineWidthValue = (typeof LINE_WIDTH_OPTIONS)[number]["value"];

type VisualStudyToolsPanelProps = {
  tool: AnnotationTool;
  onToolChange: (tool: AnnotationTool) => void;
  color: string;
  onColorChange: (color: string) => void;
  lineWidth: number;
  onLineWidthChange: (value: number) => void;
  navigationMode: boolean;
  drawingsVisible: boolean;
  annotationsVisible: boolean;
  onDrawingsVisibleChange: (visible: boolean) => void;
  onAnnotationsVisibleChange: (visible: boolean) => void;
  onClearDrawings: () => void;
  clearDrawingsLabel: string;
  onClearAnnotations: () => void;
  clearAnnotationsLabel: string;
  activeImageLabel: string;
  multiReference: boolean;
};

function toLineWidthValue(lineWidth: number): LineWidthValue {
  const match = LINE_WIDTH_OPTIONS.find((option) => Number(option.value) === lineWidth);
  return match?.value ?? "3";
}

export function VisualStudyToolsPanel({
  tool,
  onToolChange,
  color,
  onColorChange,
  lineWidth,
  onLineWidthChange,
  navigationMode,
  drawingsVisible,
  annotationsVisible,
  onDrawingsVisibleChange,
  onAnnotationsVisibleChange,
  onClearDrawings,
  clearDrawingsLabel,
  onClearAnnotations,
  clearAnnotationsLabel,
  activeImageLabel,
  multiReference
}: VisualStudyToolsPanelProps) {
  return (
    <div className="space-y-4">
      {navigationMode ? (
        <p className="rounded-lg border border-[#ffb7d5]/20 bg-[#ffb7d5]/8 px-3 py-2 text-[10px] leading-relaxed text-[#ffd6e7]/80">
          Modo livre ativo — arraste e use scroll para zoom. Desative acima para desenhar no zoom atual.
        </p>
      ) : (
        <>
          <label className="block space-y-1.5">
            <span className="text-xs text-foreground/55">Ferramenta</span>
            <CosplaySelect
              aria-label="Ferramenta de anotação"
              value={tool}
              onChange={(value) => onToolChange(value as AnnotationTool)}
              options={TOOL_OPTIONS}
              className="w-full"
            />
          </label>

          <label className="inline-flex w-full items-center gap-2 rounded-lg border border-foreground/10 bg-foreground/5 px-2 py-1.5 text-xs text-foreground/70">
            <span>Cor</span>
            <input
              type="color"
              value={color}
              onChange={(event) => onColorChange(event.target.value)}
              className="h-6 w-8 cursor-pointer rounded border-0 bg-transparent p-0"
              aria-label="Escolher cor"
            />
            <span className="font-mono text-[10px] uppercase text-foreground/45">{color}</span>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs text-foreground/55">Espessura</span>
            <CosplaySelect
              aria-label="Espessura do traço"
              value={toLineWidthValue(lineWidth)}
              onChange={(value) => onLineWidthChange(Number(value))}
              options={LINE_WIDTH_OPTIONS}
              className="w-full"
            />
          </label>
        </>
      )}

      <section className="space-y-2.5 rounded-lg border border-foreground/8 bg-foreground/[0.02] p-3">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-foreground/35">Exibição</p>

        <div className="space-y-1.5">
          <div>
            <span className="text-xs text-foreground/55">Desenhos</span>
            <span className="mt-0.5 block text-[10px] leading-snug text-foreground/30">
              Pincel, seta, círculo e retângulo
            </span>
          </div>
          <button
            type="button"
            aria-pressed={drawingsVisible}
            aria-label={drawingsVisible ? "Ocultar desenhos" : "Mostrar desenhos"}
            onClick={() => onDrawingsVisibleChange(!drawingsVisible)}
            className={`${cosplayButtonClass} w-full text-xs ${
              drawingsVisible ? "border-[#ffb7d5]/45 bg-[#ffb7d5]/12 text-[#ffd6e7]" : "text-foreground/55"
            }`}
          >
            {drawingsVisible ? "Ocultar desenhos" : "Mostrar desenhos"}
          </button>
        </div>

        <div className="space-y-1.5">
          <div>
            <span className="text-xs text-foreground/55">Anotações</span>
            <span className="mt-0.5 block text-[10px] leading-snug text-foreground/30">Texto e pins numerados</span>
          </div>
          <button
            type="button"
            aria-pressed={annotationsVisible}
            aria-label={annotationsVisible ? "Ocultar anotações" : "Mostrar anotações"}
            onClick={() => onAnnotationsVisibleChange(!annotationsVisible)}
            className={`${cosplayButtonClass} w-full text-xs ${
              annotationsVisible ? "border-[#ffb7d5]/45 bg-[#ffb7d5]/12 text-[#ffd6e7]" : "text-foreground/55"
            }`}
          >
            {annotationsVisible ? "Ocultar anotações" : "Mostrar anotações"}
          </button>
        </div>
      </section>

      {!navigationMode ? (
        <section className="space-y-1.5">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-foreground/35">Limpar</p>
          <button type="button" className={`${cosplayButtonClass} w-full text-xs`} onClick={onClearDrawings}>
            {clearDrawingsLabel}
          </button>
          <button
            type="button"
            className={`${cosplayButtonClass} w-full text-xs text-error/80 hover:border-error/40 hover:text-error`}
            onClick={onClearAnnotations}
          >
            {clearAnnotationsLabel}
          </button>
        </section>
      ) : null}

      <p className="text-[10px] leading-relaxed text-foreground/35">
        Referência ativa: <span className="text-[#ffb7d5]/90">{activeImageLabel}</span>
        {multiReference ? (
          <>
            <br />
            Troque pelas abas acima ou clique no nome da referência.
          </>
        ) : null}
      </p>
    </div>
  );
}
