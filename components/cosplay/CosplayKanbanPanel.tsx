"use client";

import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useEffect, useMemo, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  COSPLAY_TASK_COLUMN_LABELS,
  COSPLAY_TASK_COLUMNS,
  COSPLAY_TASK_PRIORITIES
} from "@/lib/cosplay/constants";
import type { CosplayTask, CosplayTaskColumn, CosplayTaskPriority } from "@/lib/cosplay/types";
import {
  deleteCosplayTaskAction,
  moveCosplayTaskAction,
  reorderCosplayTasksAction,
  upsertCosplayTaskAction
} from "@/services/cosplayActions";
import { CosplayCreateSection } from "./CosplayCreateSection";
import { CosplayDragOverlay } from "./CosplayDragOverlay";
import { CosplayEmptyState } from "./CosplayEmptyState";
import { CosplayWorkspaceShell } from "./CosplayWorkspaceShell";
import { COSPLAY_TASKS_HELP } from "@/lib/cosplay/cosplayHelpContent";
import { CosplaySelect } from "./CosplaySelect";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { cosplayButtonClass, cosplayInputClass, cosplayWorkspaceItemClass, cosplayWorkspaceSurfaceClass, formatDate } from "./cosplayUi";

type TaskEditDraft = {
  id: string;
  title: string;
  description: string;
  priority: CosplayTaskPriority;
  due_date: string;
  board_column: CosplayTaskColumn;
};

function TaskCardContent({
  task,
  dragHandle,
  onEdit,
  onDelete,
  preview = false
}: {
  task: CosplayTask;
  dragHandle: ReactNode;
  onEdit?: (task: CosplayTask) => void;
  onDelete?: (task: CosplayTask) => void;
  preview?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border p-3 ${
        preview
          ? "border-[#ffb7d5]/40 bg-[#ffb7d5]/8 shadow-2xl ring-1 ring-[#ffb7d5]/30"
          : `${cosplayWorkspaceItemClass} !p-3`
      }`}
    >
      <div className="flex items-start gap-2">
        {dragHandle}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">{task.title}</p>
          {task.description ? <p className="mt-1 text-xs text-foreground/50">{task.description}</p> : null}
          <div className="mt-2 flex flex-wrap gap-2 text-[10px] uppercase tracking-wide text-foreground/45">
            <span>{task.priority}</span>
            {task.due_date ? <span>Prazo: {formatDate(task.due_date)}</span> : null}
          </div>
        </div>
      </div>
      {!preview && onEdit && onDelete ? (
        <div className="mt-3 flex justify-end gap-2">
          <button type="button" className="text-xs text-foreground/45 hover:text-[#ffb7d5]" onClick={() => onEdit(task)}>
            Editar
          </button>
          <button type="button" className="text-xs text-foreground/45 hover:text-error" onClick={() => onDelete(task)}>
            Excluir
          </button>
        </div>
      ) : null}
    </div>
  );
}

function SortableTaskCard({
  task,
  onEdit,
  onDelete
}: {
  task: CosplayTask;
  onEdit: (task: CosplayTask) => void;
  onDelete: (task: CosplayTask) => void;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0 : 1,
    touchAction: "none" as const
  };

  return (
    <div ref={setNodeRef} style={style} className={isDragging ? "relative z-0" : undefined}>
      <TaskCardContent
        task={task}
        onEdit={onEdit}
        onDelete={onDelete}
        dragHandle={
          <button
            type="button"
            ref={setActivatorNodeRef}
            className="mt-0.5 shrink-0 cursor-grab touch-none text-foreground/35 active:cursor-grabbing"
            aria-label={`Arrastar tarefa ${task.title}`}
            style={{ touchAction: "none" }}
            {...attributes}
            {...listeners}
          >
            ⋮⋮
          </button>
        }
      />
    </div>
  );
}

function ColumnDrop({
  column,
  tasks,
  onEdit,
  onDelete
}: {
  column: CosplayTaskColumn;
  tasks: CosplayTask[];
  onEdit: (task: CosplayTask) => void;
  onDelete: (task: CosplayTask) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: column });
  const sortedTasks = useMemo(
    () => [...tasks].sort((a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at)),
    [tasks]
  );

  return (
    <div
      ref={setNodeRef}
      className={`${cosplayWorkspaceSurfaceClass} min-h-[220px] !p-3 sm:min-h-[280px] ${
        isOver ? "border-[#ffb7d5]/40 bg-[#ffb7d5]/5" : ""
      }`}
    >
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#ffb7d5]">
        {COSPLAY_TASK_COLUMN_LABELS[column]}
      </p>
      <SortableContext items={sortedTasks.map((task) => task.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-2">
          {sortedTasks.map((task) => (
            <SortableTaskCard key={task.id} task={task} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </div>
      </SortableContext>
    </div>
  );
}

function TaskEditModal({
  draft,
  isPending,
  onClose,
  onSave
}: {
  draft: TaskEditDraft;
  isPending: boolean;
  onClose: () => void;
  onSave: (draft: TaskEditDraft) => void;
}) {
  const [form, setForm] = useState(draft);

  useEffect(() => {
    setForm(draft);
  }, [draft]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[120] flex items-end justify-center p-0 sm:items-center sm:p-4">
      <button type="button" className="absolute inset-0 bg-black/70" aria-label="Fechar edição" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-t-2xl border border-[#ffb7d5]/25 bg-[#2d1030] p-4 sm:rounded-2xl">
        <h3 className="text-lg font-semibold">Editar tarefa</h3>
        <div className="mt-4 grid gap-3">
          <label className="block text-sm">
            <span className="mb-1 block text-foreground/55">Título</span>
            <input
              className={cosplayInputClass}
              value={form.title}
              onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-foreground/55">Descrição</span>
            <textarea
              className={`${cosplayInputClass} min-h-[96px]`}
              value={form.description}
              onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-foreground/55">Prioridade</span>
            <CosplaySelect
              aria-label="Prioridade da tarefa"
              value={form.priority}
              onChange={(priority) => setForm((current) => ({ ...current, priority }))}
              options={COSPLAY_TASK_PRIORITIES.map((priority) => ({ value: priority, label: priority }))}
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-foreground/55">Prazo</span>
            <input
              type="date"
              className={cosplayInputClass}
              value={form.due_date}
              onChange={(event) => setForm((current) => ({ ...current, due_date: event.target.value }))}
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-foreground/55">Coluna</span>
            <CosplaySelect
              aria-label="Coluna da tarefa"
              value={form.board_column}
              onChange={(board_column) => setForm((current) => ({ ...current, board_column }))}
              options={COSPLAY_TASK_COLUMNS.map((column) => ({
                value: column,
                label: COSPLAY_TASK_COLUMN_LABELS[column]
              }))}
            />
          </label>
        </div>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            className={cosplayButtonClass}
            disabled={isPending || !form.title.trim()}
            onClick={() => onSave(form)}
          >
            {isPending ? "Salvando..." : "Salvar"}
          </button>
          <button type="button" className="rounded-lg border border-foreground/10 px-3 py-2 text-sm text-foreground/55" onClick={onClose}>
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}

export function CosplayKanbanPanel({ projectId, tasks }: { projectId: string; tasks: CosplayTask[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [title, setTitle] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<TaskEditDraft | null>(null);
  const [pendingDeleteTask, setPendingDeleteTask] = useState<CosplayTask | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const tasksByColumn = useMemo(() => {
    const grouped = Object.fromEntries(COSPLAY_TASK_COLUMNS.map((column) => [column, [] as CosplayTask[]])) as Record<
      CosplayTaskColumn,
      CosplayTask[]
    >;

    for (const task of tasks) {
      grouped[task.board_column].push(task);
    }

    return grouped;
  }, [tasks]);

  function refreshAfterAction(action: () => Promise<void>) {
    startTransition(async () => {
      await action();
      router.refresh();
    });
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveId(null);
    if (!over) return;

    const activeTask = tasks.find((task) => task.id === String(active.id));
    if (!activeTask) return;

    const overId = String(over.id);
    const overColumn = COSPLAY_TASK_COLUMNS.includes(overId as CosplayTaskColumn)
      ? (overId as CosplayTaskColumn)
      : tasks.find((task) => task.id === overId)?.board_column;

    if (!overColumn) return;

    const columnTasks = [...tasksByColumn[overColumn]].sort(
      (a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at)
    );

    if (activeTask.board_column === overColumn) {
      if (COSPLAY_TASK_COLUMNS.includes(overId as CosplayTaskColumn)) {
        return;
      }

      const oldIndex = columnTasks.findIndex((task) => task.id === activeTask.id);
      const newIndex = columnTasks.findIndex((task) => task.id === overId);
      if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) return;

      const nextOrder = arrayMove(
        columnTasks.map((task) => task.id),
        oldIndex,
        newIndex
      );
      refreshAfterAction(() => reorderCosplayTasksAction(projectId, overColumn, nextOrder));
      return;
    }

    refreshAfterAction(() => moveCosplayTaskAction(projectId, activeTask.id, overColumn, columnTasks.length));
  }

  const activeTask = tasks.find((task) => task.id === activeId) ?? null;

  return (
    <CosplayWorkspaceShell
      title="Tarefas"
      subtitle="Organize etapas do cosplay em colunas"
      dataTour="tasks-panel"
      helpTitle={COSPLAY_TASKS_HELP.title}
      helpContent={<p>{COSPLAY_TASKS_HELP.body}</p>}
    >
      {tasks.length === 0 && !createOpen ? (
        <CosplayEmptyState
          title="Nenhuma tarefa criada"
          description="Organize a construção do cosplay criando tarefas para cada etapa."
          actionLabel="Criar Tarefa"
          onAction={() => setCreateOpen(true)}
          icon="📋"
        />
      ) : (
        <CosplayCreateSection
          label="Nova tarefa"
          className="mb-4"
          open={tasks.length === 0 ? createOpen : undefined}
          onOpenChange={tasks.length === 0 ? setCreateOpen : undefined}
        >
          {(close) => (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (!title.trim()) return;

                refreshAfterAction(async () => {
                  await upsertCosplayTaskAction(projectId, { title: title.trim() });
                  setTitle("");
                  close();
                });
              }}
              className="flex flex-col gap-2 sm:flex-row"
            >
              <input
                className={cosplayInputClass}
                placeholder="Nova tarefa"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
              />
              <button type="submit" disabled={isPending} className={`${cosplayButtonClass} w-full sm:w-auto`}>
                Adicionar
              </button>
            </form>
          )}
        </CosplayCreateSection>
      )}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={(event) => setActiveId(String(event.active.id))}
        onDragCancel={() => setActiveId(null)}
        onDragEnd={handleDragEnd}
      >
        <div className="-mx-1 flex gap-3 overflow-x-auto overscroll-x-contain pb-2 [-ms-overflow-style:none] [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 lg:grid-cols-3 xl:grid-cols-5 [&::-webkit-scrollbar]:hidden">
          {COSPLAY_TASK_COLUMNS.map((column) => (
            <div key={column} className="w-[min(100%,14rem)] shrink-0 snap-start max-sm:w-[min(92vw,14rem)] sm:w-auto sm:shrink">
              <ColumnDrop
                column={column}
                tasks={tasksByColumn[column]}
                onEdit={(task) =>
                  setEditingTask({
                    id: task.id,
                    title: task.title,
                    description: task.description ?? "",
                    priority: task.priority,
                    due_date: task.due_date ?? "",
                    board_column: task.board_column
                  })
                }
                onDelete={(task) => setPendingDeleteTask(task)}
              />
            </div>
          ))}
        </div>

        <CosplayDragOverlay>
          {activeTask ? (
            <TaskCardContent
              task={activeTask}
              preview
              dragHandle={
                <span className="mt-0.5 shrink-0 cursor-grabbing touch-none text-foreground/35" aria-hidden>
                  ⋮⋮
                </span>
              }
            />
          ) : null}
        </CosplayDragOverlay>
      </DndContext>

      {editingTask ? (
        <TaskEditModal
          draft={editingTask}
          isPending={isPending}
          onClose={() => setEditingTask(null)}
          onSave={(draft) =>
            refreshAfterAction(async () => {
              await upsertCosplayTaskAction(projectId, {
                id: draft.id,
                title: draft.title,
                description: draft.description,
                priority: draft.priority,
                due_date: draft.due_date || undefined,
                board_column: draft.board_column
              });
              setEditingTask(null);
            })
          }
        />
      ) : null}

      <ConfirmDialog
        open={pendingDeleteTask != null}
        tone="danger"
        title="Excluir tarefa"
        description={pendingDeleteTask ? `Excluir a tarefa "${pendingDeleteTask.title}"?` : ""}
        confirmLabel="Excluir"
        isPending={isPending}
        onClose={() => setPendingDeleteTask(null)}
        onConfirm={() => {
          if (!pendingDeleteTask) return;
          refreshAfterAction(async () => {
            await deleteCosplayTaskAction(projectId, pendingDeleteTask.id);
            setPendingDeleteTask(null);
          });
        }}
      />
    </CosplayWorkspaceShell>
  );
}
