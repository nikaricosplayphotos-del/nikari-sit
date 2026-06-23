"use client";

import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  type DragEndEvent,
  type DragStartEvent,
  useSensor,
  useSensors
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useEffect, useMemo, useState, useTransition, type TransitionStartFunction } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  COSPLAY_REFERENCE_TYPES,
  COSPLAY_REFERENCE_TYPE_LABELS
} from "@/lib/cosplay/constants";
import type { CosplayProjectBundle, CosplayReference, CosplayReferenceType } from "@/lib/cosplay/types";
import {
  cleanupCosplayB2UrlsAction,
  deleteCosplayReferenceAction,
  reorderCosplayReferencesAction,
  upsertCosplayReferenceAction
} from "@/services/cosplayActions";
import { CosplaySectionHeading } from "./CosplayHelpTip";
import { CosplayDragOverlay } from "./CosplayDragOverlay";
import { CosplayImageUploadField, CosplayMediaPreview, isPreviewableMediaUrl } from "./CosplayImageUpload";
import { type CosplayReferenceLightboxItem } from "./CosplayReferenceLightbox";
import { CosplayReferencesCompareView } from "./CosplayReferencesCompareView";
import { CosplaySelect } from "./CosplaySelect";
import { uploadCosplayReferenceFile } from "./cosplayUpload";
import {
  cosplayButtonClass,
  cosplayInputClass,
  cosplayPanelClass
} from "./cosplayUi";

function getReferencePreviewSrc(ref: CosplayReference) {
  return ref.file_url || (ref.url && isPreviewableMediaUrl(ref.url) ? ref.url : null);
}

function toLightboxItem(ref: CosplayReference): CosplayReferenceLightboxItem | null {
  const src = getReferencePreviewSrc(ref);
  if (!src) {
    return null;
  }

  return {
    id: ref.id,
    src,
    title: ref.title || COSPLAY_REFERENCE_TYPE_LABELS[ref.type],
    typeLabel: COSPLAY_REFERENCE_TYPE_LABELS[ref.type],
    comment: ref.comment
  };
}

type SortableReferenceCardProps = {
  refItem: CosplayReference;
  selected: boolean;
  isPending: boolean;
  startTransition: TransitionStartFunction;
  projectId: string;
  onToggleSelect: (id: string) => void;
};

function SortableReferenceCard({
  refItem,
  selected,
  isPending,
  startTransition,
  projectId,
  onToggleSelect
}: SortableReferenceCardProps) {
  const previewSrc = getReferencePreviewSrc(refItem);
  const openHref = refItem.file_url || refItem.url;

  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: refItem.id
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0 : 1,
    zIndex: isDragging ? 0 : 1
  };

  return (
    <article
      ref={setNodeRef}
      style={style}
      className={`group flex flex-col overflow-hidden rounded-xl border bg-black/15 transition ${
        selected
          ? "border-[#ffb7d5]/60 ring-2 ring-[#ffb7d5]/35"
          : "border-foreground/10 hover:border-[#ffb7d5]/25"
      }`}
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-black/30">
        {previewSrc ? (
          <button
            type="button"
            onClick={() => onToggleSelect(refItem.id)}
            className="block h-full w-full cursor-pointer"
            aria-pressed={selected}
            aria-label={
              selected
                ? `Desmarcar ${COSPLAY_REFERENCE_TYPE_LABELS[refItem.type]}`
                : `Selecionar ${COSPLAY_REFERENCE_TYPE_LABELS[refItem.type]}`
            }
          >
            <CosplayMediaPreview
              src={previewSrc}
              className={`h-full w-full object-cover transition duration-300 ${selected ? "scale-[1.02]" : "group-hover:scale-[1.03]"}`}
            />
            {selected ? <span className="pointer-events-none absolute inset-0 bg-[#ffb7d5]/12" aria-hidden /> : null}
          </button>
        ) : (
          <div
            role="button"
            tabIndex={0}
            onClick={() => onToggleSelect(refItem.id)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onToggleSelect(refItem.id);
              }
            }}
            aria-pressed={selected}
            className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-2 p-3 text-center"
          >
            <span className="rounded-full border border-foreground/10 px-2 py-0.5 text-[10px] uppercase tracking-wide text-foreground/45">
              {COSPLAY_REFERENCE_TYPE_LABELS[refItem.type]}
            </span>
            {openHref ? (
              <a
                href={openHref}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-[#ffb7d5] hover:underline"
                onClick={(event) => event.stopPropagation()}
              >
                Abrir link
              </a>
            ) : (
              <span className="text-[11px] text-foreground/35">Sem preview</span>
            )}
          </div>
        )}

        <button
          type="button"
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          aria-label="Arrastar para reordenar"
          title="Arrastar para reordenar"
          className="absolute left-2 top-2 z-10 cursor-grab rounded-md border border-foreground/10 bg-black/70 px-2 py-1 text-[10px] text-foreground/70 active:cursor-grabbing"
        >
          ⋮⋮
        </button>

        <button
          type="button"
          aria-pressed={selected}
          aria-label={selected ? "Desmarcar referência" : "Selecionar referência"}
          onClick={(event) => {
            event.stopPropagation();
            onToggleSelect(refItem.id);
          }}
          className={`absolute right-2 top-2 z-10 flex h-6 w-6 items-center justify-center rounded-md border transition ${
            selected
              ? "border-[#ffb7d5]/60 bg-[#ffb7d5] text-[#1a0814]"
              : "border-foreground/20 bg-black/70 text-transparent hover:border-[#ffb7d5]/40 group-hover:text-foreground/25"
          }`}
        >
          <svg viewBox="0 0 12 12" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M2 6.5l2.5 2.5L10 3.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <button
          type="button"
          aria-label={`Excluir ${COSPLAY_REFERENCE_TYPE_LABELS[refItem.type]}`}
          disabled={isPending}
          className="absolute bottom-2 right-2 z-10 rounded-md border border-foreground/10 bg-black/70 px-2 py-1 text-[10px] text-foreground/70 opacity-0 transition hover:border-error/40 hover:text-error group-hover:opacity-100 group-focus-within:opacity-100"
          onClick={(event) => {
            event.stopPropagation();
            startTransition(() => deleteCosplayReferenceAction(projectId, refItem.id));
          }}
        >
          Excluir
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col p-2">
        <p className="line-clamp-1 text-xs font-medium leading-snug text-foreground/90">
          {COSPLAY_REFERENCE_TYPE_LABELS[refItem.type]}
        </p>
        {refItem.comment ? (
          <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-foreground/50">{refItem.comment}</p>
        ) : null}
      </div>
    </article>
  );
}

type CosplayReferencesPanelProps = {
  projectId: string;
  references: CosplayProjectBundle["references"];
  isPending: boolean;
  startTransition: TransitionStartFunction;
};

export function CosplayReferencesPanel({
  projectId,
  references,
  isPending,
  startTransition
}: CosplayReferencesPanelProps) {
  const router = useRouter();
  const refreshAfterSave: TransitionStartFunction = (action) => {
    startTransition(async () => {
      await action();
      router.refresh();
    });
  };
  const [form, setForm] = useState<{ type: CosplayReferenceType; comment: string }>({
    type: "oficial",
    comment: ""
  });
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [pendingLink, setPendingLink] = useState<string | null>(null);
  const [uploadFieldKey, setUploadFieldKey] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [orderedIds, setOrderedIds] = useState(() => references.map((ref) => ref.id));

  useEffect(() => {
    setOrderedIds(references.map((ref) => ref.id));
  }, [references]);

  useEffect(() => {
    const validIds = new Set(references.map((ref) => ref.id));
    setSelectedIds((current) => {
      const next = new Set([...current].filter((id) => validIds.has(id)));
      return next.size === current.size ? current : next;
    });
  }, [references]);

  const referencesById = useMemo(() => new Map(references.map((ref) => [ref.id, ref])), [references]);
  const sortedReferences = useMemo(
    () => orderedIds.map((id) => referencesById.get(id)).filter((ref): ref is CosplayReference => Boolean(ref)),
    [orderedIds, referencesById]
  );

  const selectedPreviewItems = useMemo(
    () =>
      sortedReferences
        .filter((ref) => selectedIds.has(ref.id))
        .flatMap((ref) => toLightboxItem(ref) ?? []),
    [sortedReferences, selectedIds]
  );

  const selectedCount = selectedIds.size;
  const selectedWithoutPreview = selectedCount - selectedPreviewItems.length;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const activeReference = activeDragId ? referencesById.get(activeDragId) : null;

  function toggleSelect(id: string) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function clearSelection() {
    setSelectedIds(new Set());
  }

  function openSelectedViewer() {
    if (selectedPreviewItems.length === 0) {
      return;
    }
    setCompareOpen(true);
  }

  function handleDragStart(event: DragStartEvent) {
    setActiveDragId(String(event.active.id));
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveDragId(null);
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    const oldIndex = orderedIds.indexOf(String(active.id));
    const newIndex = orderedIds.indexOf(String(over.id));

    if (oldIndex === -1 || newIndex === -1) {
      return;
    }

    const nextIds = arrayMove(orderedIds, oldIndex, newIndex);
    setOrderedIds(nextIds);

    refreshAfterSave(async () => {
      await reorderCosplayReferencesAction(projectId, nextIds);
    });
  }

  function handleDragCancel() {
    setActiveDragId(null);
  }

  function resetCreateForm() {
    setForm({ type: "oficial", comment: "" });
    setPendingFile(null);
    setPendingLink(null);
    setSubmitError(null);
    setUploadFieldKey((current) => current + 1);
  }

  function closeCreateForm() {
    setCreateOpen(false);
  }

  function submitReference() {
    if (!pendingFile && !pendingLink) {
      return;
    }

    refreshAfterSave(async () => {
      setSubmitError(null);
      let uploadedUrl: string | null = null;

      try {
        if (pendingFile) {
          uploadedUrl = await uploadCosplayReferenceFile(projectId, pendingFile);

          try {
            await upsertCosplayReferenceAction(projectId, {
              type: form.type,
              file_url: uploadedUrl,
              comment: form.comment
            });
          } catch (insertError) {
            if (uploadedUrl) {
              try {
                await cleanupCosplayB2UrlsAction([uploadedUrl]);
              } catch {
                // Server action já registra falha de limpeza.
              }
            }

            throw insertError;
          }
        } else if (pendingLink) {
          await upsertCosplayReferenceAction(projectId, {
            type: form.type,
            ...(isPreviewableMediaUrl(pendingLink) ? { file_url: pendingLink } : { url: pendingLink }),
            comment: form.comment
          });
        }

        resetCreateForm();
        closeCreateForm();
      } catch (error) {
        const message = error instanceof Error ? error.message : "Não foi possível salvar a referência.";
        setSubmitError(message);
      }
    });
  }

  const selectionBar =
    selectedCount > 0 && typeof document !== "undefined"
      ? createPortal(
          <div className="fixed inset-x-0 bottom-0 z-[210] border-t border-[#ffb7d5]/25 bg-[#120812]/96 px-4 py-3 backdrop-blur-md">
            <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-foreground/70">
                {selectedCount} selecionada{selectedCount === 1 ? "" : "s"}
                {selectedWithoutPreview > 0 ? (
                  <span className="text-foreground/40">
                    {" "}
                    · {selectedWithoutPreview} sem preview
                  </span>
                ) : null}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" className={cosplayButtonClass} onClick={clearSelection}>
                  Limpar seleção
                </button>
                <button
                  type="button"
                  className={`${cosplayButtonClass} border-[#ffb7d5]/60 bg-[#ffb7d5]/25`}
                  disabled={selectedPreviewItems.length === 0}
                  onClick={openSelectedViewer}
                >
                  Abrir {selectedPreviewItems.length || selectedCount} selecionada
                  {(selectedPreviewItems.length || selectedCount) === 1 ? "" : "s"}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div className={`${cosplayPanelClass} ${selectedCount > 0 ? "pb-20" : ""}`}>
      <CosplaySectionHeading
        title="Referências"
        helpTitle="Organize inspirações"
        helpContent={
          <p>
            Selecione referências para comparar lado a lado ou ampliar. Arraste pelo ícone ⋮⋮ para reordenar a lista.
          </p>
        }
      />

      <div className="mb-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className={`${cosplayButtonClass} ${createOpen ? "border-[#ffb7d5]/60 bg-[#ffb7d5]/25" : ""}`}
            onClick={() => setCreateOpen((current) => !current)}
          >
            Nova referência
          </button>
        </div>

        {createOpen ? (
          <div className="mt-3 rounded-xl border border-[#ffb7d5]/20 bg-black/15 p-3 sm:p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#ffb7d5]/80">Nova referência</p>
              <button
                type="button"
                className="text-xs text-foreground/45 transition hover:text-foreground/75"
                onClick={closeCreateForm}
              >
                Cancelar
              </button>
            </div>
            <div className="mb-4 grid grid-cols-1 gap-2">
              <CosplaySelect
                aria-label="Tipo de referência"
                value={form.type}
                onChange={(type) => setForm((current) => ({ ...current, type }))}
                options={COSPLAY_REFERENCE_TYPES.map((type) => ({
                  value: type,
                  label: COSPLAY_REFERENCE_TYPE_LABELS[type]
                }))}
              />
              <input
                className={cosplayInputClass}
                placeholder="Informação adicional"
                value={form.comment}
                onChange={(event) => setForm((current) => ({ ...current, comment: event.target.value }))}
              />
            </div>
            <CosplayImageUploadField
              key={uploadFieldKey}
              label="Imagem, vídeo ou link"
              value={null}
              onChange={() => undefined}
              autoUpload={false}
              accept="image/*,video/*"
              previewSize="compact"
              linkPlaceholder="Cole o link da imagem, vídeo ou página"
              emptyHint="Envie do computador ou cole um link abaixo"
              onUpload={async () => ""}
              onFileReady={(file) => {
                setPendingFile(file);
                setPendingLink(null);
              }}
              onLinkApply={async (url) => {
                setPendingLink(url);
                setPendingFile(null);
              }}
            />
            <button
              type="button"
              className={`${cosplayButtonClass} mt-3 w-full sm:w-auto`}
              disabled={isPending || (!pendingFile && !pendingLink)}
              onClick={() => submitReference()}
            >
              {isPending ? "Salvando..." : "Adicionar referência"}
            </button>
            {submitError ? <p className="mt-2 text-xs text-error/90">{submitError}</p> : null}
          </div>
        ) : null}
      </div>

      {references.length === 0 ? (
        <p className="text-sm text-foreground/50">
          Nenhuma referência salva ainda. Use &quot;Nova referência&quot; para adicionar inspirações.
        </p>
      ) : (
        <>
          <p className="mb-3 text-xs text-foreground/45">
            Clique nos cards para selecionar. Use o ícone ⋮⋮ para arrastar e reordenar.
          </p>

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragCancel={handleDragCancel}
          >
            <SortableContext items={orderedIds} strategy={rectSortingStrategy}>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                {sortedReferences.map((ref) => (
                  <SortableReferenceCard
                    key={ref.id}
                    refItem={ref}
                    selected={selectedIds.has(ref.id)}
                    isPending={isPending}
                    startTransition={refreshAfterSave}
                    projectId={projectId}
                    onToggleSelect={toggleSelect}
                  />
                ))}
              </div>
            </SortableContext>

            <CosplayDragOverlay dropAnimation={null}>
              {activeReference ? (
                <div className="w-[9rem] cursor-grabbing overflow-hidden rounded-xl border border-[#ffb7d5]/50 bg-black/90 shadow-2xl ring-2 ring-[#ffb7d5]/30 sm:w-[10rem]">
                  {getReferencePreviewSrc(activeReference) ? (
                    <CosplayMediaPreview
                      src={getReferencePreviewSrc(activeReference)!}
                      className="aspect-[3/4] w-full object-cover"
                    />
                  ) : (
                    <div className="flex aspect-[3/4] items-center justify-center bg-black/40 text-xs text-foreground/45">
                      {COSPLAY_REFERENCE_TYPE_LABELS[activeReference.type]}
                    </div>
                  )}
                  <div className="border-t border-foreground/10 px-2 py-1.5">
                    <p className="truncate text-xs font-medium text-foreground/90">
                      {COSPLAY_REFERENCE_TYPE_LABELS[activeReference.type]}
                    </p>
                  </div>
                </div>
              ) : null}
            </CosplayDragOverlay>
          </DndContext>
        </>
      )}

      {selectionBar}

      {compareOpen && selectedPreviewItems.length > 0 ? (
        <CosplayReferencesCompareView
          items={selectedPreviewItems}
          onClose={() => setCompareOpen(false)}
        />
      ) : null}
    </div>
  );
}
