export type DayId = 'mon' | 'tue' | 'wed' | 'thu' | 'fri';

export interface ProductCard {
  id: string;
  productName: string;
  price: number;
  /** Количество, штуки (целое) */
  quantity: number;
  store: string;
  dish: string;
}

export const DAY_IDS: DayId[] = ['mon', 'tue', 'wed', 'thu', 'fri'];

export const DAY_LABELS: Record<DayId, string> = {
  mon: 'Понедельник',
  tue: 'Вторник',
  wed: 'Среда',
  thu: 'Четверг',
  fri: 'Пятница',
};

export interface RecipeIngredient {
  id: string;
  name: string;
  quantity: number | null;
  unit: string;
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  category: string;
  ingredients: RecipeIngredient[];
  steps: string[];
  /** Используется только для сортировки и не редактируется в форме */
  createdAt?: string;
  updatedAt?: string;
}
