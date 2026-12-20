import { useRef, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';

const buttonClass = 'min-h-11 rounded px-2 text-sm font-medium hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-500 dark:hover:bg-zinc-800';

// Activation can come from another tab, which must keep its unsaved input.
function keepCurrentPage() {}

export function PwaStatus() {
  const [registrationFailed, setRegistrationFailed] = useState(!('serviceWorker' in navigator));
  const [offlineReady, setOfflineReady] = useState(false);
  const [updating, setUpdating] = useState(false);
  const registration = useRef<ServiceWorkerRegistration | undefined>(undefined);
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onNeedReload: keepCurrentPage,
    onOfflineReady() {
      void navigator.serviceWorker.ready.then(() => setOfflineReady(true));
    },
    onRegisteredSW(_url, current) {
      registration.current = current;
      if (navigator.onLine && current?.active && !current.installing) {
        void current.update().catch(() => {
          // A failed update check still leaves the installed version available.
        });
      }
    },
    onRegisterError() {
      setRegistrationFailed(true);
    },
  });

  const dismiss = () => {
    setNeedRefresh(false);
    setOfflineReady(false);
    setRegistrationFailed(false);
  };

  const update = () => {
    const hasOpenForm = document.querySelector('[data-meal-edit-form]');
    if (hasOpenForm && !window.confirm('В открытой форме может быть несохранённый ввод. Обновить приложение?')) {
      return;
    }

    if (!registration.current?.waiting) {
      // Another tab may already have activated the waiting version.
      window.location.reload();
      return;
    }

    setUpdating(true);
    navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), { once: true });
    void updateServiceWorker();
  };

  const message = needRefresh ? 'Доступна новая версия'
    : registrationFailed ? 'Офлайн-режим не готов'
    : offlineReady ? 'Доступно офлайн'
    : '';

  return (
    <div className={message ? 'mt-2 flex flex-wrap items-center justify-between gap-x-3 border-t border-zinc-200 pt-1 text-zinc-700 dark:border-zinc-800 dark:text-zinc-200' : 'sr-only'}>
      <p className="text-sm" role="status">{message}</p>
      {message && (
        <div className="flex items-center gap-1">
          <button type="button" className={buttonClass} onClick={dismiss} disabled={updating}>
            {needRefresh ? 'Позже' : 'Закрыть'}
          </button>
          {needRefresh && (
            <button type="button" className={`${buttonClass} text-blue-700 dark:text-blue-300`} onClick={update} disabled={updating}>
              {updating ? 'Обновление…' : 'Обновить'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
