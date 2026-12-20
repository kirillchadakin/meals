import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  type DragStartEvent,
  type DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { hasSortableData } from '@dnd-kit/sortable';
import { DAY_IDS } from '../store/types';
import type { DayId } from '../store/types';
import { useMealStore } from '../store/useMealStore';
import { getDisplayedCards, getColumnDayId } from '../utils/dayHelpers';
import { DayColumn } from './DayColumn';
import { ProductCard } from './ProductCard';

function useKanbanSensors() {
  return useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );
}

export function KanbanBoard() {
  const days = useMealStore((s) => s.days);
  const moveProduct = useMealStore((s) => s.moveProduct);
  const reorderDisplayedInDay = useMealStore((s) => s.reorderDisplayedInDay);
  const sensors = useKanbanSensors();
  const [activeId, setActiveId] = useState<string | null>(null);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const fromColumnId = hasSortableData(active)
      ? String(active.data.current.sortable.containerId)
      : null;
    const fromDay = fromColumnId ? getColumnDayId(fromColumnId) : null;
    if (!fromDay) return;

    const toDayFromColumn = getColumnDayId(String(over.id));
    if (toDayFromColumn && fromDay !== toDayFromColumn) {
      const toList = days[toDayFromColumn] ?? [];
      moveProduct(fromDay, toDayFromColumn, activeId, toList.length);
      return;
    }

    if (hasSortableData(over)) {
      const toColumnId = String(over.data.current.sortable.containerId);
      const toDay = getColumnDayId(toColumnId) as DayId | null;
      if (!toDay) return;

      const toDisplayedIndex = over.data.current.sortable.index;

      if (fromDay === toDay) {
        const raw = days[fromDay] ?? [];
        const displayed = getDisplayedCards(raw);
        const fromIndex = displayed.findIndex((c) => c.id === activeId);
        if (fromIndex === -1) return;
        const newOrder = arrayMove(
          displayed.map((c) => c.id),
          fromIndex,
          toDisplayedIndex
        );
        reorderDisplayedInDay(fromDay, newOrder);
      } else {
        const toRaw = days[toDay] ?? [];
        const toDisplayed = getDisplayedCards(toRaw);
        const insertRawIndex =
          toDisplayedIndex >= toDisplayed.length
            ? toRaw.length
            : toRaw.findIndex((c) => c.id === toDisplayed[toDisplayedIndex].id);
        const safeIndex = insertRawIndex < 0 ? toRaw.length : insertRawIndex;
        moveProduct(fromDay, toDay, activeId, safeIndex);
      }
    }
  };

  const activeCard = activeId
    ? DAY_IDS.flatMap((dayId) => days[dayId] ?? []).find((c) => c.id === activeId)
    : null;

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <div className="flex gap-3 overflow-x-auto pb-4 md:pointer-fine:flex-1 md:pointer-fine:overflow-visible">
        {DAY_IDS.map((dayId) => (
          <DayColumn key={dayId} dayId={dayId} cards={days[dayId] ?? []} />
        ))}
      </div>
      <DragOverlay>
        {activeCard ? <ProductCard card={activeCard} isDragging /> : null}
      </DragOverlay>
    </DndContext>
  );
}
