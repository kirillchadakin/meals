import { useState } from 'react';
import { Settings } from 'lucide-react';
import { KanbanBoard } from './components/KanbanBoard';
import { SettingsModal } from './components/SettingsModal';
import { PwaStatus } from './components/PwaStatus';

function App() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  return (
    <div className="flex min-h-[100dvh] flex-col bg-zinc-100 dark:bg-zinc-950">
      <header className="app-header shrink-0 border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between">
          <h1 className="text-base font-semibold text-zinc-800 dark:text-zinc-200 sm:text-lg">
            Покупки на неделю
          </h1>
          <button
            type="button"
            aria-label="Настройки"
            onClick={() => setIsSettingsOpen(true)}
            className="rounded p-1.5 text-zinc-500 hover:bg-zinc-100 pointer-coarse:grid pointer-coarse:size-11 pointer-coarse:place-items-center dark:text-zinc-400 dark:hover:bg-zinc-800"
          >
            <Settings size={20} />
          </button>
        </div>
        {import.meta.env.PROD && <PwaStatus />}
      </header>
      <main className="app-main min-w-0 flex-1">
        <KanbanBoard />
      </main>
      {isSettingsOpen && <SettingsModal onClose={() => setIsSettingsOpen(false)} />}
    </div>
  );
}

export default App;
