import { useState, useCallback } from 'react';
import { Copy, GripVertical } from 'lucide-react';
import type { ProductCard as ProductCardType } from '../store/types';
import { formatPrice } from '../utils/formatPrice';

interface ProductCardProps {
  card: ProductCardType;
  isDragging?: boolean;
  dragHandleProps?: Record<string, unknown>;
  innerRef?: (el: HTMLElement | null) => void;
  onDelete?: () => void;
  onUpdate?: (patch: Partial<Omit<ProductCardType, 'id'>>) => void;
  onDuplicate?: () => void;
}

const inputClass =
  'w-full rounded border border-zinc-300 px-2 py-1.5 text-base pointer-fine:text-sm dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100';

export function ProductCard({
  card,
  isDragging,
  dragHandleProps,
  innerRef,
  onDelete,
  onUpdate,
  onDuplicate,
}: ProductCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    productName: card.productName,
    price: String(card.price),
    quantity: String(card.quantity ?? 1),
    store: card.store ?? '',
    dish: card.dish ?? '',
  });

  const startEditing = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      e.preventDefault();
      setForm({
        productName: card.productName,
        price: String(card.price),
        quantity: String(card.quantity ?? 1),
        store: card.store ?? '',
        dish: card.dish ?? '',
      });
      setIsEditing(true);
    },
    [card]
  );

  const cancelEditing = useCallback(
    (e?: React.MouseEvent) => {
      e?.stopPropagation();
      e?.preventDefault();
      setIsEditing(false);
    },
    []
  );

  const saveEditing = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const price = parseFloat(form.price.replace(',', '.'));
      const quantity = Math.max(1, Math.floor(parseInt(form.quantity, 10) || 1));
      if (!form.productName.trim() || Number.isNaN(price) || price < 0 || !onUpdate) return;
      onUpdate({
        productName: form.productName.trim(),
        price,
        quantity,
        store: form.store.trim(),
        dish: form.dish.trim(),
      });
      setIsEditing(false);
    },
    [form, onUpdate]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') cancelEditing();
    },
    [cancelEditing]
  );

  if (isEditing && onUpdate) {
    return (
      <div
        ref={innerRef}
        className="rounded-lg border border-blue-300 bg-white p-2.5 shadow-sm dark:bg-zinc-800 dark:border-blue-600 sm:p-3"
        onKeyDown={handleKeyDown}
      >
        <form
          data-meal-edit-form
          onSubmit={saveEditing}
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <input
            type="text"
            placeholder="Название продукта"
            value={form.productName}
            onChange={(e) => setForm((f) => ({ ...f, productName: e.target.value }))}
            className={`${inputClass} mb-2`}
            autoFocus
          />
          <div className="mb-2 grid grid-cols-2 gap-2">
            <input
              type="text"
              inputMode="decimal"
              placeholder="Цена"
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              className={inputClass}
            />
            <input
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="Кол-во"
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
              className={inputClass}
            />
          </div>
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
              Сохранить
            </button>
            <button
              type="button"
              onClick={cancelEditing}
              className="rounded border border-zinc-300 px-3 py-1.5 text-sm dark:border-zinc-600"
            >
              Отмена
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div
      ref={innerRef}
      className={`
        rounded-lg border bg-white p-2.5 shadow-sm transition-shadow
        dark:bg-zinc-800 dark:border-zinc-600
        sm:p-3
        ${isDragging ? 'opacity-80 shadow-lg ring-2 ring-blue-400 cursor-grabbing' : ''}
      `}
    >
      <div className="flex items-start gap-1">
        {dragHandleProps && (
          <button
            type="button"
            {...dragHandleProps}
            aria-label={`Перетащить: ${card.productName}`}
            className="-ml-1 grid size-6 shrink-0 touch-none cursor-grab place-items-center rounded text-zinc-500 active:cursor-grabbing pointer-coarse:size-10 dark:text-zinc-400"
          >
            <GripVertical size={18} />
          </button>
        )}
        <div className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
          <span className="wrap-anywhere font-medium text-zinc-900 dark:text-zinc-100 text-sm sm:text-base">
            {card.productName}
          </span>
          <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400 shrink-0">
            {formatPrice(card.price)} × {(card.quantity ?? 1)} шт.
          </span>
        </div>
      </div>
      <div className="mt-1 flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          {(card.store || card.dish) && (
            <div className="wrap-anywhere text-xs text-zinc-500 dark:text-zinc-400 space-y-0.5">
              {card.store && <div>{card.store}</div>}
              {card.dish && <div>{card.dish}</div>}
            </div>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          {onDuplicate && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                onDuplicate();
              }}
              onPointerDown={(e) => e.stopPropagation()}
              className="rounded p-1 text-zinc-400 hover:bg-zinc-200 hover:text-zinc-600 dark:hover:bg-zinc-700 dark:hover:text-zinc-300"
              title="Копировать"
              aria-label="Копировать"
            >
              <Copy className="h-[18px] w-[18px]" strokeWidth={2} />
            </button>
          )}
          {onUpdate && (
            <button
              type="button"
              onClick={startEditing}
              onPointerDown={(e) => e.stopPropagation()}
              className="rounded p-1 text-zinc-400 hover:bg-zinc-200 hover:text-zinc-600 dark:hover:bg-zinc-700 dark:hover:text-zinc-300"
              title="Редактировать"
              aria-label="Редактировать"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); e.preventDefault(); onDelete(); }}
              onPointerDown={(e) => e.stopPropagation()}
              className="rounded p-1 text-zinc-400 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-900/30 dark:hover:text-red-400"
              title="Удалить"
              aria-label="Удалить"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
