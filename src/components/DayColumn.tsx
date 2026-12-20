import { useDroppable, useDndContext } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, hasSortableData } from '@dnd-kit/sortable';
import type { DayId, ProductCard } from '../store/types';
import { DAY_LABELS } from '../store/types';
import { useMealStore } from '../store/useMealStore';
import { formatPrice } from '../utils/formatPrice';
import {
  getDayRemainder,
  getDayTotal,
  getDisplayedCards,
  groupCardsByStore,
  getColumnId,
} from '../utils/dayHelpers';
import { SortableProductCard } from './SortableProductCard';
import { AddProductForm } from './AddProductForm';

interface DayColumnProps {
  dayId: DayId;
  cards: ProductCard[];
}

export function DayColumn({ dayId, cards }: DayColumnProps) {
  const columnId = getColumnId(dayId);
  const { setNodeRef } = useDroppable({ id: columnId });
  const { over } = useDndContext();
  const dailyBudget = useMealStore((s) => s.dailyBudget);
  const total = getDayTotal(cards);
  const remainder = getDayRemainder(cards, dailyBudget);
  const displayed = getDisplayedCards(cards);
  const groups = groupCardsByStore(cards);

  const isOverColumn =
    over?.id === columnId ||
    (hasSortableData(over) && over.data.current?.sortable?.containerId === columnId);

  return (
    <div
      ref={setNodeRef}
      className={`
        flex min-w-[260px] max-w-[320px] shrink-0 flex-col rounded-xl border bg-zinc-100/80 p-3 dark:bg-zinc-900/80 dark:border-zinc-700
        sm:min-w-[280px] md:pointer-fine:flex-1 md:pointer-fine:min-w-0 md:pointer-fine:max-w-none ${isOverColumn ? 'ring-2 ring-blue-400' : ''}
      `}
    >
      <div className="mb-2 flex flex-col gap-1">
        <h2 className="font-semibold text-zinc-800 dark:text-zinc-200">
          {DAY_LABELS[dayId]}
        </h2>
        <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
          Итого: {formatPrice(total)}
        </p>
        <p
          className={`text-sm font-medium ${
            remainder >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'
          }`}
        >
          Остаток: {formatPrice(remainder)}
        </p>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
        <SortableContext
          id={columnId}
          items={displayed.map((c) => c.id)}
          strategy={verticalListSortingStrategy}
        >
          {groups.map((g) => (
            <div key={g.key} className="space-y-2">
              <div className="wrap-anywhere text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {g.key}
              </div>
              {g.items.map((card) => (
                <SortableProductCard key={card.id} dayId={dayId} card={card} />
              ))}
            </div>
          ))}
        </SortableContext>
        <AddProductForm dayId={dayId} />
      </div>
    </div>
  );
}
