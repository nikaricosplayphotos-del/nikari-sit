"use client";

import { EditIcon } from "@/components/admin/AdminIcons";

type BulkActionBarProps = {
  selectedCount: number;
  totalCount: number;
  onSelectAll: () => void;
  onClearSelection: () => void;
  onEditRequest: () => void;
  onDeleteRequest: () => void;
  onMoveToTop?: () => void;
  onMoveToBottom?: () => void;
};

export function BulkActionBar({
  selectedCount,
  totalCount,
  onSelectAll,
  onClearSelection,
  onEditRequest,
  onDeleteRequest,
  onMoveToTop,
  onMoveToBottom
}: BulkActionBarProps) {
  const deletingAll = selectedCount === totalCount && totalCount > 0;
  const canBulkEdit = selectedCount >= 1;

  if (!selectedCount) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 pb-[env(safe-area-inset-bottom)] lg:pointer-events-auto lg:static lg:z-30 lg:mx-0 lg:mb-4 lg:pb-0">
      <div className="pointer-events-auto border-t border-[#ff6600]/25 bg-[#0d0d0f] px-4 py-3 shadow-[0_-16px_48px_rgba(0,0,0,0.55)] lg:rounded-2xl lg:border lg:border-[#ff6600]/20 lg:px-4 lg:shadow-none">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-bold text-white">
            {selectedCount} de {totalCount} selecionada(s)
          </p>
          <p className="text-xs text-white/45">
            {canBulkEdit
              ? onMoveToTop
                ? "Arraste uma selecionada para mover o lote · ou use os atalhos de posição"
                : "Edite ou exclua as selecionadas de uma vez"
              : "Selecione ao menos uma foto para editar ou excluir em lote"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onSelectAll}
            disabled={selectedCount === totalCount}
            className="rounded-full border border-white/10 px-3 py-2 text-xs font-bold text-white/65 transition hover:border-[#ff6600]/35 hover:text-[#ff6600] disabled:opacity-40"
          >
            Marcar todas
          </button>
          <button
            type="button"
            onClick={onClearSelection}
            className="rounded-full border border-white/10 px-3 py-2 text-xs font-bold text-white/65 transition hover:text-white"
          >
            Limpar
          </button>
          {canBulkEdit && onMoveToTop ? (
            <button
              type="button"
              onClick={onMoveToTop}
              className="rounded-full border border-white/10 px-3 py-2 text-xs font-bold text-white/65 transition hover:border-[#ff6600]/35 hover:text-[#ff6600]"
            >
              ↑ Topo
            </button>
          ) : null}
          {canBulkEdit && onMoveToBottom ? (
            <button
              type="button"
              onClick={onMoveToBottom}
              className="rounded-full border border-white/10 px-3 py-2 text-xs font-bold text-white/65 transition hover:border-[#ff6600]/35 hover:text-[#ff6600]"
            >
              ↓ Final
            </button>
          ) : null}
          {canBulkEdit ? (
            <button
              type="button"
              onClick={onEditRequest}
              className="neon-button inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold"
            >
              <EditIcon className="h-4 w-4" />
              Editar selecionadas
            </button>
          ) : null}
          <button
            type="button"
            onClick={onDeleteRequest}
            className="rounded-full border border-red-300/20 bg-red-500/10 px-3 py-2.5 text-xs font-bold text-red-100/85 transition hover:border-red-200/40 hover:bg-red-500/18 hover:text-red-50"
          >
            {deletingAll ? "Excluir todas..." : "Excluir selecionadas..."}
          </button>
        </div>
      </div>
      </div>
    </div>
  );
}
