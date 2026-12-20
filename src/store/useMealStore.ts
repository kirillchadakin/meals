import { create } from 'zustand';
import type { DayId, ProductCard } from './types';
import { DAY_IDS } from './types';

const BUDGET_STORAGE_KEY = 'meal_budget';
const DEFAULT_DAILY_BUDGET = 1200;

interface MealState {
  days: Record<DayId, ProductCard[]>;
  dailyBudget: number;
  addProduct: (dayId: DayId, card: Omit<ProductCard, 'id'>) => void;
  updateProduct: (dayId: DayId, id: string, patch: Partial<Omit<ProductCard, 'id'>>) => void;
  removeProduct: (dayId: DayId, id: string) => void;
  moveProduct: (fromDay: DayId, toDay: DayId, cardId: string, index: number) => void;
  reorderInDay: (dayId: DayId, fromIndex: number, toIndex: number) => void;
  reorderDisplayedInDay: (dayId: DayId, newDisplayedOrder: string[]) => void;
  setDailyBudget: (budget: number) => void;
}

const STORAGE_KEY = 'meal_products';

const createId = (): string => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  if (typeof crypto !== 'undefined' && 'getRandomValues' in crypto) {
    const buf = new Uint8Array(16);
    crypto.getRandomValues(buf);
    return Array.from(buf)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  return `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}`;
};

const initialDays = (): Record<DayId, ProductCard[]> =>
  DAY_IDS.reduce((acc, id) => ({ ...acc, [id]: [] }), {} as Record<DayId, ProductCard[]>);

const loadFromLocalStorage = (): Record<DayId, ProductCard[]> => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialDays();
    const parsed = JSON.parse(raw);
    const days = initialDays();
    for (const id of DAY_IDS) {
      if (Array.isArray(parsed[id])) {
        days[id] = parsed[id];
      }
    }
    return days;
  } catch {
    return initialDays();
  }
};

const saveToLocalStorage = (days: Record<DayId, ProductCard[]>) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(days));
};

const loadBudgetFromLocalStorage = (): number => {
  try {
    const raw = localStorage.getItem(BUDGET_STORAGE_KEY);
    if (raw === null) return DEFAULT_DAILY_BUDGET;
    const num = Number(raw);
    return Number.isFinite(num) && num >= 0 ? num : DEFAULT_DAILY_BUDGET;
  } catch {
    return DEFAULT_DAILY_BUDGET;
  }
};

const saveBudgetToLocalStorage = (budget: number) => {
  localStorage.setItem(BUDGET_STORAGE_KEY, String(budget));
};

export const useMealStore = create<MealState>((set) => ({
  days: loadFromLocalStorage(),
  dailyBudget: loadBudgetFromLocalStorage(),

  addProduct: (dayId, card) => {
    set((state) => {
      const newCard: ProductCard = {
        ...card,
        quantity: Math.max(1, Math.floor(Number(card.quantity)) || 1),
        id: createId(),
      };
      const list = [...(state.days[dayId] ?? []), newCard];
      const nextDays = { ...state.days, [dayId]: list };
      saveToLocalStorage(nextDays);
      return { days: nextDays };
    });
  },

  updateProduct: (dayId, id, patch) => {
    set((state) => {
      const list = state.days[dayId] ?? [];
      const nextList = list.map((c) => (c.id === id ? { ...c, ...patch } : c));
      const nextDays = { ...state.days, [dayId]: nextList };
      saveToLocalStorage(nextDays);
      return { days: nextDays };
    });
  },

  removeProduct: (dayId, id) => {
    set((state) => {
      const list = (state.days[dayId] ?? []).filter((c) => c.id !== id);
      const nextDays = { ...state.days, [dayId]: list };
      saveToLocalStorage(nextDays);
      return { days: nextDays };
    });
  },

  moveProduct: (fromDay, toDay, cardId, index) => {
    set((state) => {
      const fromList = state.days[fromDay] ?? [];
      const card = fromList.find((c) => c.id === cardId);
      if (!card) return state;
      const fromFiltered = fromList.filter((c) => c.id !== cardId);
      const toList = [...(state.days[toDay] ?? [])];
      toList.splice(index, 0, card);
      const nextDays = {
        ...state.days,
        [fromDay]: fromFiltered,
        [toDay]: toList,
      };
      saveToLocalStorage(nextDays);
      return { days: nextDays };
    });
  },

  reorderInDay: (dayId, fromIndex, toIndex) => {
    set((state) => {
      const list = [...(state.days[dayId] ?? [])];
      const [removed] = list.splice(fromIndex, 1);
      list.splice(toIndex, 0, removed);
      const nextDays = { ...state.days, [dayId]: list };
      saveToLocalStorage(nextDays);
      return { days: nextDays };
    });
  },

  reorderDisplayedInDay: (dayId, newDisplayedOrder) => {
    set((state) => {
      const raw = state.days[dayId] ?? [];
      const ordered = newDisplayedOrder
        .map((id) => raw.find((c) => c.id === id))
        .filter((c): c is ProductCard => Boolean(c));
      const rest = raw.filter((c) => !newDisplayedOrder.includes(c.id));
      const nextList = [...ordered, ...rest];
      const nextDays = { ...state.days, [dayId]: nextList };
      saveToLocalStorage(nextDays);
      return { days: nextDays };
    });
  },

  setDailyBudget: (budget) => {
    const safe = Number.isFinite(budget) && budget >= 0 ? budget : DEFAULT_DAILY_BUDGET;
    saveBudgetToLocalStorage(safe);
    set({ dailyBudget: safe });
  },
}));
