"use client";

import { useEffect, useRef, useState } from "react";
import type { CosplayReferenceCategory } from "@/lib/cosplay/types";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { cosplayButtonClass, cosplayInputClass, cosplayScrollPinkClass } from "../cosplayUi";

export type ReferenceCategoryGroup = {
  category: CosplayReferenceCategory;
  references: unknown[];
};

type CosplayReferenceCategoryFilterProps = {
  groups: ReferenceCategoryGroup[];
  selectedIds: Set<string>;
  onSelectedIdsChange: (ids: Set<string>) => void;
  showEmptyCategories: boolean;
  onShowEmptyCategoriesChange: (show: boolean) => void;
  onCreateCategory?: (name: string) => void;
  onDeleteCategory?: (categoryId: string) => void;
  creating?: boolean;
  deleting?: boolean;
};

export function CosplayReferenceCategoryFilter({
  groups,
  selectedIds,
  onSelectedIdsChange,
  showEmptyCategories,
  onShowEmptyCategoriesChange,
  onCreateCategory,
  onDeleteCategory,
  creating,
  deleting
}: CosplayReferenceCategoryFilterProps) {
  const [open, setOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [pendingDelete, setPendingDelete] = useState<{ category: CosplayReferenceCategory; referenceCount: number } | null>(
    null
  );
  const containerRef = useRef<HTMLDivElement>(null);

  const nonEmptyGroups = groups.filter((group) => group.references.length > 0);
  const emptyCount = groups.length - nonEmptyGroups.length;
  const listGroups = showEmptyCategories ? groups : nonEmptyGroups;

  useEffect(() => {
    if (!open) return;
    const handleClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  const label =
    selectedIds.size === 0
      ? "Categorias"
      : `${selectedIds.size} categoria${selectedIds.size === 1 ? "" : "s"}`;

  function toggleCategory(categoryId: string) {
    const next = new Set(selectedIds);
    if (next.has(categoryId)) next.delete(categoryId);
    else next.add(categoryId);
    onSelectedIdsChange(next);
  }

  function isCategoryChecked(categoryId: string) {
    return selectedIds.size === 0 || selectedIds.has(categoryId);
  }

  function handleCategoryToggle(categoryId: string) {
    if (selectedIds.size === 0) {
      onSelectedIdsChange(
        new Set(listGroups.filter((group) => group.category.id !== categoryId).map((group) => group.category.id))
      );
      return;
    }

    const nextChecked = !selectedIds.has(categoryId);
    if (nextChecked) {
      const next = new Set(selectedIds);
      next.add(categoryId);
      if (next.size >= listGroups.length) {
        onSelectedIdsChange(new Set());
      } else {
        onSelectedIdsChange(next);
      }
      return;
    }

    toggleCategory(categoryId);
  }

  function handleCreate() {
    const trimmed = newName.trim();
    if (!trimmed || !onCreateCategory) return;
    onCreateCategory(trimmed);
    setNewName("");
  }

  function handleDelete(category: CosplayReferenceCategory, referenceCount: number) {
    if (!onDeleteCategory || deleting) return;
    setPendingDelete({ category, referenceCount });
  }

  return (
    <>
      <div className="relative" ref={containerRef}>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className={`${cosplayButtonClass} !px-2.5 !py-1.5 text-xs ${
            selectedIds.size > 0 ? "border-[#ffb7d5]/40 bg-[#ffb7d5]/10" : ""
          }`}
          aria-expanded={open}
          aria-haspopup="listbox"
        >
          {label}
          <span className="ml-1 text-foreground/35">{open ? "▴" : "▾"}</span>
        </button>

        {open ? (
          <div className="absolute left-0 top-full z-50 mt-1.5 w-56 max-w-[calc(100vw-2rem)] rounded-xl border border-foreground/12 bg-[color-mix(in_srgb,var(--surface-elevated)_98%,transparent)] p-2 shadow-xl shadow-black/40 max-sm:max-h-[50dvh] max-sm:overflow-y-auto">
            <div className="mb-1 flex items-center justify-between px-1">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-foreground/35">Filtrar</span>
              {selectedIds.size > 0 ? (
                <button
                  type="button"
                  className="text-[10px] text-[#ffb7d5]/80 hover:text-[#ffb7d5]"
                  onClick={() => onSelectedIdsChange(new Set())}
                >
                  Limpar
                </button>
              ) : null}
            </div>

            <ul className={`max-h-52 space-y-0.5 overflow-y-auto ${cosplayScrollPinkClass}`}>
              {listGroups.map(({ category, references }) => (
                <li key={category.id} className="group flex items-center gap-0.5">
                  <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-foreground/70 hover:bg-foreground/5">
                    <input
                      type="checkbox"
                      className="accent-[#ffb7d5]"
                      checked={isCategoryChecked(category.id)}
                      onChange={() => handleCategoryToggle(category.id)}
                    />
                    <span className="min-w-0 flex-1 truncate">{category.name}</span>
                    <span className="tabular-nums text-foreground/30">{references.length}</span>
                  </label>
                  {onDeleteCategory ? (
                    <button
                      type="button"
                      aria-label={`Excluir categoria ${category.name}`}
                      disabled={deleting}
                      className="mr-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-sm text-foreground/25 transition hover:bg-error/50 hover:text-error disabled:opacity-40"
                      onClick={() => handleDelete(category, references.length)}
                    >
                      ×
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>

            {emptyCount > 0 ? (
              <label className="mt-2 flex cursor-pointer items-center gap-2 border-t border-foreground/8 px-2 pt-2 text-xs text-foreground/55">
                <input
                  type="checkbox"
                  className="accent-[#ffb7d5]"
                  checked={showEmptyCategories}
                  onChange={(event) => onShowEmptyCategoriesChange(event.target.checked)}
                />
                Mostrar categorias vazias
              </label>
            ) : null}

            {onCreateCategory ? (
              <div className="mt-2 flex gap-1 border-t border-foreground/8 pt-2">
                <input
                  className={`${cosplayInputClass} !py-1.5 text-xs`}
                  placeholder="Nova categoria"
                  value={newName}
                  onChange={(event) => setNewName(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") handleCreate();
                  }}
                />
                <button
                  type="button"
                  className={`${cosplayButtonClass} !px-2 text-xs`}
                  disabled={creating || !newName.trim()}
                  onClick={handleCreate}
                >
                  +
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      <ConfirmDialog
        open={pendingDelete != null}
        tone="danger"
        title="Excluir categoria"
        description={
          pendingDelete
            ? pendingDelete.referenceCount > 0
              ? `Excluir "${pendingDelete.category.name}"? As ${pendingDelete.referenceCount} referência${pendingDelete.referenceCount === 1 ? "" : "s"} irão para Outros.`
              : `Excluir a categoria "${pendingDelete.category.name}"?`
            : ""
        }
        confirmLabel="Excluir"
        isPending={Boolean(deleting)}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => {
          if (!pendingDelete || !onDeleteCategory) return;
          onDeleteCategory(pendingDelete.category.id);
          setPendingDelete(null);
        }}
      />
    </>
  );
}
