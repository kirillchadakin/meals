import { useState } from 'react';
import type { DayId } from '../store/types';
import { useMealStore } from '../store/useMealStore';

interface AddProductFormProps {
  dayId: DayId;
  onAdded?: () => void;
}

const inputClass = 'w-full rounded border border-zinc-300 px-2 py-1.5 text-base pointer-fine:text-sm dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100';

const initial = { productName: '', price: '', quantity: '1', store: '', dish: '' };

export function AddProductForm({ dayId, onAdded }: AddProductFormProps) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(initial);
  const addProduct = useMealStore((s) => s.addProduct);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const price = parseFloat(form.price.replace(',', '.'));
    const quantity = Math.max(1, Math.floor(parseInt(form.quantity, 10) || 1));
    if (!form.productName.trim() || Number.isNaN(price) || price < 0) return;
    addProduct(dayId, {
      productName: form.productName.trim(),
      price,
      quantity,
      store: form.store.trim(),
      dish: form.dish.trim(),
    });
    setForm(initial);
    setOpen(false);
    onAdded?.();
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full rounded-lg border-2 border-dashed border-zinc-300 py-2.5 text-zinc-500 transition hover:border-zinc-400 hover:text-zinc-600 active:bg-zinc-100 dark:border-zinc-600 dark:text-zinc-400 dark:hover:border-zinc-500 dark:hover:text-zinc-300 dark:active:bg-zinc-800 sm:py-3 min-h-[44px] touch-manipulation"
      >
        <span className="sm:inline">+ Добавить продукт</span>
      </button>
    );
  }

  return (
    <form
      data-meal-edit-form
      onSubmit={handleSubmit}
      className="rounded-lg border border-zinc-200 bg-zinc-50 p-2.5 dark:border-zinc-600 dark:bg-zinc-800/50 sm:p-3"
    >
      <input
        type="text"
        placeholder="Название продукта"
        value={form.productName}
        onChange={(e) => setForm((f) => ({ ...f, productName: e.target.value }))}
        className={`${inputClass} mb-2`}
        autoFocus
      />
      <input
        type="text"
        inputMode="decimal"
        placeholder="Цена"
        value={form.price}
        onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
        className={`${inputClass} mb-2`}
      />
      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder="Количество (шт.)"
        value={form.quantity}
        onChange={(e) => {
          const v = e.target.value.replace(/\D/g, '');
          setForm((f) => ({
            ...f,
            quantity: v === '' ? '' : String(Math.min(parseInt(v, 10) || 0, 999_999)),
          }));
        }}
        onBlur={() =>
          setForm((f) => ({ ...f, quantity: f.quantity === '' ? '1' : f.quantity }))
        }
        className={`${inputClass} mb-2`}
      />
      <input
        type="text"
        placeholder="Магазин"
        value={form.store}
        onChange={(e) => setForm((f) => ({ ...f, store: e.target.value }))}
        className={`${inputClass} mb-2`}
      />
      <input
        type="text"
        placeholder="Блюдо"
        value={form.dish}
        onChange={(e) => setForm((f) => ({ ...f, dish: e.target.value }))}
        className={`${inputClass} mb-3`}
      />
      <div className="flex gap-2">
        <button
          type="submit"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700"
        >
          Добавить
        </button>
        <button
          type="button"
          onClick={() => { setOpen(false); setForm(initial); }}
          className="rounded border border-zinc-300 px-3 py-1.5 text-sm dark:border-zinc-600"
        >
          Отмена
        </button>
      </div>
    </form>
  );
}
