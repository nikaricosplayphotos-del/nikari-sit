"use client";

import { useEffect, useMemo, useState, type Dispatch, type ReactNode, type SetStateAction, type TransitionStartFunction } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  COSPLAY_REFERENCE_TYPES,
  COSPLAY_REFERENCE_TYPE_LABELS
} from "@/lib/cosplay/constants";
import {
  COSPLAY_REFERENCE_LIMIT,
  getAllCategoryGroups
} from "@/lib/cosplay/referenceCategories";
import type { CosplayReference, CosplayReferenceCategory, CosplayReferenceType, CosplayVisualComparison } from "@/lib/cosplay/types";
import { studiesForReference } from "@/lib/cosplay/visualStudy";
import {
  createCosplayReferenceCategoryAction,
  cleanupCosplayB2UrlsAction,
  deleteCosplayReferenceCategoryAction,
  deleteCosplayReferencesAction,
  deleteCosplayVisualComparisonAction,
  setCosplayPrimaryReferenceAction,
  upsertCosplayReferenceAction
} from "@/services/cosplayActions";
import { CosplaySelect } from "../CosplaySelect";
import { uploadCosplayReferenceFile } from "../cosplayUpload";
import { CosplayEmptyState } from "../CosplayEmptyState";
import {
  CosplayReferenceImageSlots,
  type PendingReferenceImage
} from "./CosplayReferenceImageSlots";
import { CosplayReferenceCategoryFilter } from "./CosplayReferenceCategoryFilter";
import { CosplayReferenceGridCard } from "./CosplayReferenceGridCard";
import { CosplaySavedStudiesStrip } from "./CosplaySavedStudiesStrip";
import { cosplayButtonClass, cosplayInputClass, cosplayWorkspaceSurfaceClass } from "../cosplayUi";

type CosplayReferenceBoardProps = {
  projectId: string;
  references: CosplayReference[];
  categories: CosplayReferenceCategory[];
  savedStudies: CosplayVisualComparison[];
  selectedIds: Set<string>;
  onSelectedIdsChange: (ids: Set<string>) => void;
  isPending: boolean;
  startTransition: TransitionStartFunction;
  onReferencesChange: Dispatch<SetStateAction<CosplayReference[]>>;
  onCategoriesChange: Dispatch<SetStateAction<CosplayReferenceCategory[]>>;
  onStudiesChange: Dispatch<SetStateAction<CosplayVisualComparison[]>>;
  onOpenVisualStudy: (references: CosplayReference[]) => void;
  onReopenStudy: (study: CosplayVisualComparison) => void;
};

type PendingConfirm = { kind: "delete-study"; study: CosplayVisualComparison } | { kind: "bulk-delete" } | null;

function getShowEmptyCategoriesStorageKey(projectId: string) {
  return `nikari-cosplay-show-empty-categories-${projectId}`;
}

function readShowEmptyCategories(projectId: string) {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(getShowEmptyCategoriesStorageKey(projectId)) === "true";
  } catch {
    return false;
  }
}

function filterReferencesByCategories(
  references: CosplayReference[],
  categories: CosplayReferenceCategory[],
  selectedCategoryIds: Set<string>
) {
  if (selectedCategoryIds.size === 0) return references;
  const outros = categories.find((category) => category.name === "Outros");
  return references.filter((reference) => {
    const categoryId = reference.category_id || outros?.id;
    return categoryId ? selectedCategoryIds.has(categoryId) : false;
  });
}

const BROWSE_GRID_CLASS =
  "grid grid-cols-1 gap-2 sm:grid-cols-[repeat(auto-fill,minmax(240px,1fr))] sm:gap-3";

export function CosplayReferenceBoard({
  projectId,
  references,
  categories,
  savedStudies,
  selectedIds,
  onSelectedIdsChange,
  isPending,
  startTransition,
  onReferencesChange,
  onCategoriesChange,
  onStudiesChange,
  onOpenVisualStudy,
  onReopenStudy
}: CosplayReferenceBoardProps) {
  const [createOpen, setCreateOpen] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm>(null);
  const [form, setForm] = useState<{ type: CosplayReferenceType; category_id: string; comment: string }>({
    type: "oficial",
    category_id: "",
    comment: ""
  });
  const [pendingImages, setPendingImages] = useState<PendingReferenceImage[]>([]);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<Set<string>>(() => new Set());
  const [showEmptyCategories, setShowEmptyCategories] = useState(false);

  const groups = useMemo(() => getAllCategoryGroups(categories, references), [categories, references]);

  const visibleReferences = useMemo(
    () => filterReferencesByCategories(references, categories, selectedCategoryIds),
    [categories, references, selectedCategoryIds]
  );

  const filterSummary = useMemo(() => {
    if (selectedCategoryIds.size === 0) return null;
    return categories
      .filter((category) => selectedCategoryIds.has(category.id))
      .map((category) => category.name)
      .join(" • ");
  }, [categories, selectedCategoryIds]);

  const sortedSavedStudies = useMemo(
    () =>
      [...savedStudies].sort(
        (a, b) => new Date(b.updated_at ?? b.created_at).getTime() - new Date(a.updated_at ?? a.created_at).getTime()
      ),
    [savedStudies]
  );

  const selectedCount = selectedIds.size;
  const isEmpty = references.length === 0;

  useEffect(() => {
    setShowEmptyCategories(readShowEmptyCategories(projectId));
  }, [projectId]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(getShowEmptyCategoriesStorageKey(projectId), String(showEmptyCategories));
  }, [showEmptyCategories, projectId]);

  useEffect(() => {
    if (!form.category_id && categories[0]) {
      setForm((current) => ({ ...current, category_id: categories[0].id }));
    }
  }, [categories, form.category_id]);

  function toggleSelect(id: string) {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onSelectedIdsChange(next);
  }

  function resolveSelectedReferences() {
    return [...selectedIds]
      .map((id) => references.find((reference) => reference.id === id))
      .filter((reference): reference is CosplayReference => reference != null);
  }

  function handleSetPrimary(reference: CosplayReference) {
    const nextId = reference.is_primary ? null : reference.id;
    startTransition(async () => {
      await setCosplayPrimaryReferenceAction(projectId, nextId);
      onReferencesChange((current) =>
        current.map((item) => ({
          ...item,
          is_primary: nextId != null && item.id === nextId
        }))
      );
    });
  }

  function handleDeleteStudy(study: CosplayVisualComparison) {
    setPendingConfirm({ kind: "delete-study", study });
  }

  function handleBulkDelete() {
    if (selectedIds.size === 0) return;
    setPendingConfirm({ kind: "bulk-delete" });
  }

  async function runPendingConfirm() {
    if (!pendingConfirm) return;

    if (pendingConfirm.kind === "delete-study") {
      await deleteCosplayVisualComparisonAction(projectId, pendingConfirm.study.id);
      onStudiesChange((current) => current.filter((item) => item.id !== pendingConfirm.study.id));
    } else if (pendingConfirm.kind === "bulk-delete") {
      await deleteCosplayReferencesAction(projectId, [...selectedIds]);
      onReferencesChange((current) => current.filter((item) => !selectedIds.has(item.id)));
      onSelectedIdsChange(new Set());
    }

    setPendingConfirm(null);
  }

  function resetCreateForm() {
    setCreateOpen(false);
    setSubmitError(null);
    pendingImages.forEach((slot) => URL.revokeObjectURL(slot.previewUrl));
    setPendingImages([]);
    setForm((current) => ({
      type: "oficial",
      category_id: categories[0]?.id ?? current.category_id,
      comment: ""
    }));
  }

  async function submitReference() {
    if (pendingImages.length === 0) return;

    startTransition(async () => {
      setSubmitError(null);
      setUploadProgress(null);
      const uploadedUrls: string[] = [];
      const createdReferences: CosplayReference[] = [];
      const total = pendingImages.length;

      try {
        await Promise.all(
          pendingImages.map(async (slot, index) => {
            setUploadProgress(`Enviando ${index + 1}/${total}…`);
            const url = await uploadCosplayReferenceFile(projectId, slot.file);
            uploadedUrls.push(url);

            try {
              const created = await upsertCosplayReferenceAction(projectId, {
                type: form.type,
                category_id: form.category_id,
                file_url: url,
                comment: form.comment
              });
              if (created) {
                createdReferences.push(created);
              }
            } catch (insertError) {
              try {
                await cleanupCosplayB2UrlsAction([url]);
              } catch {
                // Server action já registra falha de limpeza.
              }
              throw insertError;
            }
          })
        );

        if (createdReferences.length) {
          onReferencesChange((current) => [...current, ...createdReferences]);
        }

        resetCreateForm();
        setUploadProgress(null);
      } catch (error) {
        if (uploadedUrls.length) {
          try {
            await cleanupCosplayB2UrlsAction(uploadedUrls);
          } catch {
            // Server action já registra falha de limpeza.
          }
        }

        const message = error instanceof Error ? error.message : "Não foi possível salvar a referência.";
        setSubmitError(message);
        setUploadProgress(null);
      }
    });
  }

  const remainingReferenceSlots = Math.max(0, COSPLAY_REFERENCE_LIMIT - references.length);

  const referenceCreateForm = (
    <div className={cosplayWorkspaceSurfaceClass}>
      <div className="mb-4 flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#ffb7d5]/80">Nova referência</p>
        <button type="button" className="text-xs text-foreground/45 transition hover:text-foreground/75" onClick={resetCreateForm}>
          Cancelar
        </button>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <CosplaySelect
          aria-label="Tipo"
          value={form.type}
          onChange={(type) => setForm((current) => ({ ...current, type }))}
          options={COSPLAY_REFERENCE_TYPES.map((type) => ({
            value: type,
            label: COSPLAY_REFERENCE_TYPE_LABELS[type]
          }))}
        />
        <CosplaySelect
          aria-label="Categoria"
          value={form.category_id}
          onChange={(category_id) => setForm((current) => ({ ...current, category_id }))}
          options={categories.map((category) => ({ value: category.id, label: category.name }))}
        />
        <input
          className={`${cosplayInputClass} sm:col-span-2`}
          placeholder="Observação (opcional)"
          value={form.comment}
          onChange={(event) => setForm((current) => ({ ...current, comment: event.target.value }))}
        />
      </div>
      <CosplayReferenceImageSlots
        slots={pendingImages}
        onChange={setPendingImages}
        maxSlots={remainingReferenceSlots}
        disabled={isPending}
      />
      <button
        type="button"
        className={`${cosplayButtonClass} mt-3`}
        disabled={isPending || pendingImages.length === 0}
        onClick={() => void submitReference()}
      >
        {isPending
          ? uploadProgress ?? "Salvando..."
          : pendingImages.length <= 1
            ? "Adicionar referência"
            : `Adicionar ${pendingImages.length} referências`}
      </button>
      {uploadProgress && !isPending ? <p className="mt-2 text-xs text-foreground/50">{uploadProgress}</p> : null}
      {submitError ? <p className="mt-2 text-xs text-error/90">{submitError}</p> : null}
    </div>
  );

  let mainContent: ReactNode;

  if (isEmpty) {
    mainContent = createOpen ? (
      referenceCreateForm
    ) : (
      <CosplayEmptyState
        title="Nenhuma referência adicionada"
        description="Adicione imagens de roupa, peruca, maquiagem e props. Selecione e abra o Estudo Visual para planejar."
        actionLabel="Adicionar referência"
        onAction={() => setCreateOpen(true)}
        icon="🖼"
      />
    );
  } else if (visibleReferences.length === 0) {
    mainContent = (
      <p className="text-sm text-foreground/45">
        Nenhuma referência neste filtro. Ajuste as categorias ou ative &quot;Mostrar categorias vazias&quot;.
      </p>
    );
  } else {
    mainContent = (
      <>
        <div className={BROWSE_GRID_CLASS}>
          {visibleReferences.map((reference) => (
            <CosplayReferenceGridCard
              key={reference.id}
              reference={reference}
              selected={selectedIds.has(reference.id)}
              savedStudy={studiesForReference(savedStudies, reference.id)[0] ?? null}
              onToggle={() => toggleSelect(reference.id)}
              onSetPrimary={() => handleSetPrimary(reference)}
              onOpenStudy={onReopenStudy}
            />
          ))}
        </div>
      </>
    );
  }

  return (
    <div className="flex flex-col">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-foreground/8 px-3 py-2">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          {!isEmpty ? (
            <>
              <CosplayReferenceCategoryFilter
                groups={groups}
                selectedIds={selectedCategoryIds}
                onSelectedIdsChange={setSelectedCategoryIds}
                showEmptyCategories={showEmptyCategories}
                onShowEmptyCategoriesChange={setShowEmptyCategories}
                creating={isPending}
                deleting={isPending}
                onCreateCategory={(name) =>
                  startTransition(async () => {
                    const created = await createCosplayReferenceCategoryAction(projectId, name);
                    onCategoriesChange((current) => [...current, created]);
                  })
                }
                onDeleteCategory={(categoryId) =>
                  startTransition(async () => {
                    await deleteCosplayReferenceCategoryAction(projectId, categoryId);
                    const outrosId = categories.find((category) => category.name === "Outros")?.id ?? null;
                    onCategoriesChange((current) => current.filter((category) => category.id !== categoryId));
                    if (outrosId) {
                      onReferencesChange((current) =>
                        current.map((reference) =>
                          reference.category_id === categoryId ? { ...reference, category_id: outrosId } : reference
                        )
                      );
                    }
                    setSelectedCategoryIds((current) => {
                      if (!current.has(categoryId)) return current;
                      const next = new Set(current);
                      next.delete(categoryId);
                      return next;
                    });
                  })
                }
              />
              {filterSummary ? (
                <p className="text-[11px] text-foreground/40">
                  Exibindo: <span className="text-foreground/65">{filterSummary}</span>
                </p>
              ) : null}
              <span className="text-[11px] text-foreground/30">
                {references.length}/{COSPLAY_REFERENCE_LIMIT}
              </span>
            </>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isEmpty ? (
            <button
              type="button"
              className={`${cosplayButtonClass} !px-2.5 !py-1.5 text-xs`}
              onClick={() => (createOpen ? resetCreateForm() : setCreateOpen(true))}
            >
              {createOpen ? "Cancelar" : "+ Nova referência"}
            </button>
          ) : null}
        </div>
      </div>

      {!isEmpty && createOpen ? (
        <div className="shrink-0 border-b border-foreground/8 px-3 py-3">{referenceCreateForm}</div>
      ) : null}

      {sortedSavedStudies.length > 0 ? (
        <CosplaySavedStudiesStrip
          studies={sortedSavedStudies}
          isPending={isPending}
          onReopenStudy={onReopenStudy}
          onRequestDelete={handleDeleteStudy}
        />
      ) : null}

      <div
        data-cosplay-scroll
        className={`px-3 py-3 ${isEmpty && !createOpen ? "flex min-h-[16rem] items-center justify-center" : ""}`}
      >
        <div className={isEmpty && !createOpen ? "w-full max-w-lg" : "w-full"}>{mainContent}</div>
      </div>

      {selectedCount > 0 ? (
        <div className="shrink-0 border-t border-[#ffb7d5]/25 bg-[#120812]/96 px-3 py-3 backdrop-blur-md max-sm:px-2 sm:px-4">
          <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 max-sm:flex-col max-sm:items-stretch">
            <p className="text-sm text-foreground/70 max-sm:text-center">
              {selectedCount} referência{selectedCount === 1 ? "" : "s"} selecionada{selectedCount === 1 ? "" : "s"}
            </p>
            <div className="flex flex-wrap gap-2 max-sm:w-full max-sm:flex-col">
              <button type="button" className={`${cosplayButtonClass} max-sm:w-full`} onClick={() => onSelectedIdsChange(new Set())}>
                Limpar
              </button>
              <button
                type="button"
                className={`${cosplayButtonClass} max-sm:w-full border-error/40 text-error/90 hover:border-error/55 hover:bg-error/10`}
                onClick={handleBulkDelete}
              >
                Apagar
              </button>
              <button
                type="button"
                className={`${cosplayButtonClass} max-sm:w-full border-[#ffb7d5]/60 bg-[#ffb7d5]/25`}
                onClick={() => onOpenVisualStudy(resolveSelectedReferences())}
              >
                Abrir Estudo Visual
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={pendingConfirm != null}
        tone="danger"
        title={pendingConfirm?.kind === "bulk-delete" ? "Excluir referências" : "Excluir estudo"}
        description={
          pendingConfirm?.kind === "bulk-delete"
            ? `Excluir ${selectedCount} referência${selectedCount === 1 ? "" : "s"}? Esta ação não pode ser desfeita.`
            : `Excluir o estudo "${pendingConfirm?.study.name?.trim() || "Estudo visual"}"? Esta ação não pode ser desfeita.`
        }
        confirmLabel="Excluir"
        isPending={isPending}
        onClose={() => setPendingConfirm(null)}
        onConfirm={() => startTransition(runPendingConfirm)}
      />
    </div>
  );
}
