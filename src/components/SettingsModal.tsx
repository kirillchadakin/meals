import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useMealStore } from '../store/useMealStore';

interface SettingsModalProps {
  onClose: () => void;
}

export function SettingsModal({ onClose }: SettingsModalProps) {
  const dailyBudget = useMealStore((s) => s.dailyBudget);
  const setDailyBudget = useMealStore((s) => s.setDailyBudget);
  const backdrop = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const viewport = window.visualViewport;
    const element = backdrop.current;
    if (!viewport || !element) return;

    const fitViewport = () => {
      element.style.top = `${viewport.offsetTop}px`;
      element.style.height = `${viewport.height}px`;
    };

    fitViewport();
    viewport.addEventListener('resize', fitViewport);
    viewport.addEventListener('scroll', fitViewport);
    return () => {
      viewport.removeEventListener('resize', fitViewport);
      viewport.removeEventListener('scroll', fitViewport);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return createPortal(
    <div
      ref={backdrop}
      className="settings-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        className="max-h-full w-full max-w-sm overflow-y-auto rounded-xl bg-white p-6 shadow-xl dark:bg-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 id="settings-title" className="text-lg font-semibold text-zinc-800 dark:text-zinc-200">
            Настройки
          </h2>
          <button
            type="button"
            aria-label="Закрыть настройки"
            onClick={onClose}
            className="rounded p-1 text-zinc-500 hover:bg-zinc-100 pointer-coarse:grid pointer-coarse:size-11 pointer-coarse:place-items-center dark:text-zinc-400 dark:hover:bg-zinc-800"
          >
            <X size={18} />
          </button>
        </div>

        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Дневной лимит
          <div className="mt-1 flex items-center gap-1">
            <input
              type="number"
              inputMode="decimal"
              min={0}
              value={dailyBudget}
              onChange={(e) => setDailyBudget(Number(e.target.value))}
              className="w-full rounded border border-zinc-300 px-2 py-1.5 text-base pointer-fine:text-sm dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            />
            <span className="shrink-0 text-sm text-zinc-500 dark:text-zinc-400">₽</span>
          </div>
        </label>
      </div>
    </div>,
    document.body,
  );
}
