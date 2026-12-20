import type { ProductCard } from '../store/types';

/** Дневной «кошелёк» для строки «Остаток» в колонке. */
export function getDayTotal(cards: ProductCard[]): number {
  return cards.reduce((sum, c) => sum + c.price * (c.quantity ?? 1), 0);
}

export function getDayRemainder(cards: ProductCard[], budget: number): number {
  return budget - getDayTotal(cards);
}

export function groupCardsByStore(
  cards: ProductCard[]
): Array<{ key: string; items: ProductCard[] }> {
  const map = new Map<string, ProductCard[]>();
  for (const c of cards) {
    const key = c.store || '(без значения)';
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(c);
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, items]) => ({ key, items }));
}

/** Порядок карточек как на экране (всегда по группам магазинов, для перетаскивания). */
export function getDisplayedCards(cards: ProductCard[]): ProductCard[] {
  return groupCardsByStore(cards).flatMap((g) => g.items);
}

export const COLUMN_PREFIX = 'column-';

export function getColumnId(dayId: import('../store/types').DayId): string {
  return `${COLUMN_PREFIX}${dayId}`;
}

export function getColumnDayId(containerId: string): import('../store/types').DayId | null {
  if (typeof containerId === 'string' && containerId.startsWith(COLUMN_PREFIX)) {
    const day = containerId.slice(COLUMN_PREFIX.length) as import('../store/types').DayId;
    if (['mon', 'tue', 'wed', 'thu', 'fri'].includes(day)) return day;
  }
  return null;
}
