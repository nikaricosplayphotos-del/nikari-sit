"use client";

import { useEffect, useMemo, useRef, useState, type TransitionStartFunction } from "react";
import { useRouter } from "next/navigation";
import { chunkComparisonPairs, DEFAULT_COMPARISON_SETTINGS, parseComparisonSettings } from "@/lib/cosplay/comparisonSettings";
import { getReferencePreviewSrc } from "@/lib/cosplay/referenceCategories";
import type {
  CosplayAnnotationStroke,
  CosplayComparisonImage,
  CosplayComparisonSettings,
  CosplayReference,
  CosplayVisualComparison
} from "@/lib/cosplay/types";
import {
  getComparisonImages,
  getDrawableAnnotations,
  normalizeComparisonAnnotations
} from "@/lib/cosplay/visualComparison";
import {
  deleteCosplayVisualComparisonAction,
  upsertCosplayVisualComparisonAction
} from "@/services/cosplayActions";
import { AnnotationToolbar, type AnnotationTool } from "../ImageAnnotationCanvas";
import { uploadCosplayFile } from "../cosplayUpload";
import { CosplayHelpTip } from "../CosplayHelpTip";
import { CosplayEmptyState } from "../CosplayEmptyState";
import { COSPLAY_COMPARISONS_HELP } from "@/lib/cosplay/cosplayHelpContent";
import { cosplayButtonClass, cosplayInputClass, cosplayReferenceImageFrameClass, cosplayReferenceImageGridClass, cosplayReferenceImagePanelClass } from "../cosplayUi";
import { ComparisonImagePanel } from "./ComparisonImagePanel";

type DraftComparison = {
  id?: string;
  name: string;
  images: CosplayComparisonImage[];
  annotations: CosplayAnnotationStroke[];
  settings: CosplayComparisonSettings;
};

function emptyDraft(): DraftComparison {
  return {
    name: "",
    images: [],
    annotations: [],
    settings: { ...DEFAULT_COMPARISON_SETTINGS }
  };
}

function draftFromComparison(item: CosplayVisualComparison): DraftComparison {
  const images = getComparisonImages(item);
  const settings = parseComparisonSettings(item.settings);
  const annotations = normalizeComparisonAnnotations(getDrawableAnnotations(item.annotations ?? []), images);

  return {
    id: item.id,
    name: item.name ?? "",
    images,
    annotations,
    settings
  };
}

type CosplayComparisonStudioProps = {
  projectId: string;
  comparisons: CosplayVisualComparison[];
  isPending: boolean;
  startTransition: TransitionStartFunction;
  seedReferences?: CosplayReference[];
  onSeedConsumed?: () => void;
};

export function CosplayComparisonStudio({
  projectId,
  comparisons,
  isPending,
  startTransition,
  seedReferences = [],
  onSeedConsumed
}: CosplayComparisonStudioProps) {
  const router = useRouter();
  const [draft, setDraft] = useState<DraftComparison>(emptyDraft);
  const [tool, setTool] = useState<AnnotationTool>("freehand");
  const [color, setColor] = useState("#ff4d8d");
  const [lineWidth, setLineWidth] = useState(2);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const annotationsVisible = draft.settings.annotationsVisible !== false;

  useEffect(() => {
    if (seedReferences.length === 0) return;

    const images = seedReferences.flatMap((reference, index) => {
      const url = getReferencePreviewSrc(reference);
      if (!url) return [];
      return [
        {
          id: crypto.randomUUID(),
          url,
          label: reference.comment?.trim() || `Referência ${index + 1}`
        } satisfies CosplayComparisonImage
      ];
    });

    if (images.length > 0) {
      setDraft({
        name: "",
        images,
        annotations: [],
        settings: { ...DEFAULT_COMPARISON_SETTINGS }
      });
    }

    onSeedConsumed?.();
  }, [onSeedConsumed, seedReferences]);

  const pairs = useMemo(() => chunkComparisonPairs(draft.images), [draft.images]);
  const sortedComparisons = useMemo(
    () =>
      [...comparisons].sort(
        (a, b) => new Date(b.updated_at ?? b.created_at).getTime() - new Date(a.updated_at ?? a.created_at).getTime()
      ),
    [comparisons]
  );

  function updateSettings(patch: Partial<CosplayComparisonSettings>) {
    setDraft((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  }

  function handleSave() {
    if (draft.images.length === 0) return;

    startTransition(async () => {
      await upsertCosplayVisualComparisonAction(projectId, {
        id: draft.id,
        name: draft.name.trim() || undefined,
        images: draft.images,
        annotations: draft.annotations,
        settings: draft.settings
      });
      if (!draft.id) setDraft(emptyDraft());
      router.refresh();
    });
  }

  function addImageFromFile(file: File) {
    startTransition(async () => {
      const url = await uploadCosplayFile(projectId, file);
      const image: CosplayComparisonImage = {
        id: crypto.randomUUID(),
        url,
        label: `Imagem ${draft.images.length + 1}`
      };
      setDraft((prev) => ({
        ...prev,
        images: [...prev.images, image]
      }));
    });
  }

  function clearActiveImageAnnotations() {
    if (draft.images.length === 0) return;
    setDraft((prev) => ({ ...prev, annotations: [] }));
  }

  const isEmpty = sortedComparisons.length === 0 && draft.images.length === 0;

  return (
    <div className="flex h-full flex-col lg:flex-row">
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-foreground/90">Comparações</h3>
                <CosplayHelpTip title={COSPLAY_COMPARISONS_HELP.title} variant="spirit-blossom" trigger="both">
                  <p>{COSPLAY_COMPARISONS_HELP.body}</p>
                  <p className="mt-2 text-foreground/50">
                    Desenhe, adicione texto e pins sobre cada imagem para planejar ajustes.
                  </p>
                </CosplayHelpTip>
              </div>
              <p className="text-xs text-foreground/40">Análise visual com desenhos, texto e pins</p>
            </div>
          </div>
          {!isEmpty ? (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className={`${cosplayButtonClass} !px-2.5 !py-1.5 text-xs ${
                  annotationsVisible ? "border-[#ffb7d5]/50 bg-[#ffb7d5]/15" : ""
                }`}
                onClick={() => updateSettings({ annotationsVisible: !annotationsVisible })}
                title={annotationsVisible ? "Ver imagem original" : "Ver imagem + planejamento"}
              >
                {annotationsVisible ? "Ocultar anotações" : "Mostrar anotações"}
              </button>
              <button type="button" className={cosplayButtonClass} onClick={() => setDraft(emptyDraft())}>
                Nova Comparação
              </button>
              <button
                type="button"
                className={cosplayButtonClass}
                disabled={!draft.images.length || isPending}
                onClick={handleSave}
              >
                {isPending ? "Salvando..." : "Salvar Comparação"}
              </button>
            </div>
          ) : null}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) addImageFromFile(file);
            event.currentTarget.value = "";
          }}
        />

        {isEmpty ? (
          <CosplayEmptyState
            title="Nenhuma comparação criada"
            description="Compare versões, anote detalhes e planeje ajustes visuais."
            actionLabel="Criar Comparação"
            onAction={() => fileInputRef.current?.click()}
            icon="⚖"
          />
        ) : (
          <>
            <input
              className={`${cosplayInputClass} mb-4 max-w-md`}
              placeholder="Nome da comparação (ex.: Roupa, Peruca...)"
              value={draft.name}
              onChange={(event) => setDraft((prev) => ({ ...prev, name: event.target.value }))}
            />

            <div className="space-y-4">
              {pairs.map(([left, right], rowIndex) => (
                <div key={rowIndex} className={cosplayReferenceImageGridClass}>
                  {[left, right].map((image, columnIndex) =>
                    image ? (
                      <ComparisonImagePanel
                        key={image.id}
                        image={image}
                        index={rowIndex * 2 + columnIndex}
                        images={draft.images}
                        annotations={draft.annotations}
                        annotationsVisible={annotationsVisible}
                        tool={tool}
                        color={color}
                        lineWidth={lineWidth}
                        onAnnotationsChange={(annotations) => setDraft((prev) => ({ ...prev, annotations }))}
                      />
                    ) : (
                      <button
                        key={`add-${rowIndex}-${columnIndex}`}
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className={`${cosplayReferenceImagePanelClass} ${cosplayReferenceImageFrameClass} flex flex-col items-center justify-center rounded-lg border border-dashed border-foreground/15 bg-black/10 text-[#ffb7d5]/70 hover:border-[#ffb7d5]/35`}
                      >
                        <span className="text-2xl">+</span>
                        <span className="text-sm">Adicionar imagem</span>
                      </button>
                    )
                  )}
                </div>
              ))}

              {draft.images.length % 2 === 0 ? (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full rounded-xl border border-dashed border-foreground/15 py-4 text-sm text-[#ffb7d5]/70 hover:border-[#ffb7d5]/35"
                >
                  + Adicionar par de imagens
                </button>
              ) : null}
            </div>

            {sortedComparisons.length > 0 ? (
              <div className="mt-8 border-t border-foreground/8 pt-6">
                <p className="mb-3 text-xs uppercase tracking-wide text-foreground/40">Comparações salvas</p>
                <ul className="space-y-2">
                  {sortedComparisons.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between rounded-lg border border-foreground/10 bg-black/20 px-3 py-2"
                    >
                      <button
                        type="button"
                        className="text-sm text-foreground/80 hover:text-[#ffb7d5]"
                        onClick={() => setDraft(draftFromComparison(item))}
                      >
                        {item.name || "Comparação"}
                      </button>
                      <button
                        type="button"
                        className="text-xs text-foreground/40 hover:text-error"
                        onClick={() =>
                          startTransition(async () => {
                            await deleteCosplayVisualComparisonAction(projectId, item.id);
                            router.refresh();
                          })
                        }
                      >
                        Excluir
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </>
        )}
      </div>

      {!isEmpty ? (
        <aside className="w-full shrink-0 border-t border-foreground/8 bg-black/30 p-4 lg:w-56 lg:border-l lg:border-t-0">
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-wide text-foreground/40">Ferramentas</p>
          <p className="mb-2 text-[10px] text-foreground/35">Aplique em qualquer painel — cada imagem é independente.</p>
          <AnnotationToolbar
            tool={tool}
            onToolChange={setTool}
            color={color}
            onColorChange={setColor}
            onClearAll={clearActiveImageAnnotations}
          />
          <div className="mt-4 space-y-2">
            <label className="block text-xs text-foreground/50">Espessura</label>
            <div className="flex gap-1">
              {[
                { label: "Fina", value: 1 },
                { label: "Média", value: 3 },
                { label: "Grossa", value: 6 }
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setLineWidth(preset.value)}
                  className={`flex-1 rounded-lg px-2 py-1 text-[10px] ${
                    lineWidth === preset.value ? "bg-[#ffb7d5]/20 text-[#ffb7d5]" : "bg-foreground/5 text-foreground/55"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </aside>
      ) : null}
    </div>
  );
}
