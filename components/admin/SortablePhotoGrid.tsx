"use client";

import {
  DndContext,
  DragOverlay,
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
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

type SortablePhotoGridProps<T extends { id: string }> = {
  items: T[];
  onReorder: (orderedIds: string[]) => void;
  selectedIds?: Set<string>;
  scrollContainerRef?: React.RefObject<HTMLElement | null>;
  dragEnabled?: boolean;
  gridClassName?: string;
  renderItem: (item: T, options: { isDragging: boolean; dragHandleProps?: Record<string, unknown> }) => ReactNode;
};

export function moveIdsBlock(orderedIds: string[], activeId: string, overId: string, selectedIds: Set<string>) {
  const movingIds = orderedIds.filter((id) => selectedIds.has(id));

  if (!movingIds.includes(activeId) || movingIds.length <= 1) {
    const from = orderedIds.indexOf(activeId);
    const to = orderedIds.indexOf(overId);

    if (from === -1 || to === -1) {
      return orderedIds;
    }

    return arrayMove(orderedIds, from, to);
  }

  const remaining = orderedIds.filter((id) => !selectedIds.has(id));
  const activeIndex = orderedIds.indexOf(activeId);
  const overIndex = orderedIds.indexOf(overId);

  if (activeIndex === -1 || overIndex === -1) {
    return orderedIds;
  }

  let insertAt = remaining.indexOf(overId);

  if (insertAt === -1) {
    insertAt = orderedIds.slice(0, overIndex).filter((id) => !selectedIds.has(id)).length;

    if (activeIndex < overIndex) {
      insertAt += 1;
    }
  } else if (activeIndex < overIndex) {
    insertAt += 1;
  }

  const next = [...remaining];
  next.splice(insertAt, 0, ...movingIds);
  return next;
}

export function moveSelectedIdsBlock(orderedIds: string[], selectedIds: Set<string>, position: "start" | "end") {
  const movingIds = orderedIds.filter((id) => selectedIds.has(id));

  if (!movingIds.length) {
    return orderedIds;
  }

  const remaining = orderedIds.filter((id) => !selectedIds.has(id));
  return position === "start" ? [...movingIds, ...remaining] : [...remaining, ...movingIds];
}

function SortableItem<T extends { id: string }>({
  item,
  selectedIds,
  activeId,
  dragEnabled,
  renderItem
}: {
  item: T;
  selectedIds: Set<string>;
  activeId: string | null;
  dragEnabled: boolean;
  renderItem: SortablePhotoGridProps<T>["renderItem"];
}) {
  const batchDragActive = Boolean(activeId && selectedIds.size > 1 && selectedIds.has(activeId));
  const isBatchSibling = batchDragActive && selectedIds.has(item.id) && item.id !== activeId;

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
    data: { type: "photo" },
    disabled: !dragEnabled
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.45 : isBatchSibling ? 0.55 : 1,
    zIndex: isDragging ? 20 : selectedIds.has(item.id) ? 2 : 1
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`h-full ${selectedIds.has(item.id) ? "rounded-2xl ring-1 ring-accent/35" : ""} ${isBatchSibling ? "scale-[0.98]" : ""}`}
    >
      {renderItem(item, {
        isDragging,
        dragHandleProps: dragEnabled ? { ...attributes, ...listeners } : undefined
      })}
    </div>
  );
}

export function SortablePhotoGrid<T extends { id: string }>({
  items,
  onReorder,
  selectedIds = new Set(),
  scrollContainerRef,
  dragEnabled = true,
  gridClassName = "grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4",
  renderItem
}: SortablePhotoGridProps<T>) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const autoScrollFrame = useRef<number | null>(null);

  const itemIds = useMemo(() => items.map((item) => item.id), [items]);
  const activeItem = items.find((item) => item.id === activeId) ?? null;
  const activeBatchCount =
    activeId && selectedIds.has(activeId) && selectedIds.size > 1 ? selectedIds.size : 1;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    return () => {
      if (autoScrollFrame.current) {
        cancelAnimationFrame(autoScrollFrame.current);
      }
    };
  }, []);

  function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id));
  }

  function handleDragMove(event: { delta: { y: number }; active: { rect: { current: { translated: { top: number; height: number } | null } } } }) {
    const container = scrollContainerRef?.current;

    if (!container) {
      return;
    }

    const translated = event.active.rect.current.translated;

    if (!translated) {
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const pointerY = translated.top + translated.height / 2;
    const edge = 72;
    let speed = 0;

    if (pointerY < containerRect.top + edge) {
      speed = -Math.min(18, ((containerRect.top + edge - pointerY) / edge) * 18);
    } else if (pointerY > containerRect.bottom - edge) {
      speed = Math.min(18, ((pointerY - (containerRect.bottom - edge)) / edge) * 18);
    }

    if (speed !== 0) {
      container.scrollTop += speed;
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveId(null);
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    const activeIndex = itemIds.indexOf(String(active.id));
    const overIndex = itemIds.indexOf(String(over.id));

    if (activeIndex === -1 || overIndex === -1) {
      return;
    }

    const nextIds = moveIdsBlock(itemIds, String(active.id), String(over.id), selectedIds);

    if (nextIds.join("|") !== itemIds.join("|")) {
      onReorder(nextIds);
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragMove={handleDragMove}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <SortableContext items={itemIds} strategy={rectSortingStrategy}>
        <div className={gridClassName}>
          {items.map((item) => (
            <SortableItem
              key={item.id}
              item={item}
              selectedIds={selectedIds}
              activeId={activeId}
              dragEnabled={dragEnabled}
              renderItem={renderItem}
            />
          ))}
        </div>
      </SortableContext>

      <DragOverlay>
        {activeItem ? (
          <div className="relative scale-[1.02] opacity-90">
            {renderItem(activeItem, { isDragging: true, dragHandleProps: {} })}
            {activeBatchCount > 1 ? (
              <span className="absolute -right-2 -top-2 flex h-7 min-w-7 items-center justify-center rounded-full border border-accent/50 bg-accent px-1.5 text-[11px] font-black text-[var(--accent-ink)] shadow-lg">
                {activeBatchCount}
              </span>
            ) : null}
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
