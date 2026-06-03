import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { StickyNote, ArrowLeft, Moon, Sun, LogOut, Info } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth, signOutDemo } from '@/contexts/AuthContext';
import { signOut as fbSignOut } from '@/firebase/auth';

export function Settings() {
  const { theme, setTheme } = useTheme();
  const { user, demoMode, configured } = useAuth();
  const nav = useNavigate();

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950">
      <header className="sticky top-0 z-10 bg-white/70 dark:bg-neutral-950/70 backdrop-blur-md border-b border-neutral-200/60 dark:border-neutral-800/60">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-3">
          <button
            onClick={() => nav(-1)}
            className="p-2 -ml-1 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800"
            aria-label="Back"
          >
            <ArrowLeft size={18} />
          </button>
          <h1 className="text-base sm:text-lg font-semibold">Settings</h1>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-4">
        <motion.section
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/70 dark:border-neutral-800 p-5"
        >
          <div className="flex items-center gap-2 text-sm font-semibold mb-1">
            <Info size={15} className="text-neutral-400" /> Account
          </div>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-4">
            {user?.email} {demoMode && <span className="ml-2 inline-flex items-center text-[10px] font-semibold uppercase tracking-wider text-amber-700 bg-amber-50 dark:bg-amber-900/30 dark:text-amber-300 px-2 py-0.5 rounded-full">Demo</span>}
          </p>
          <button
            onClick={async () => {
              if (demoMode) signOutDemo();
              else await fbSignOut();
              nav('/login');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-neutral-200 dark:border-neutral-800 text-sm font-medium hover:bg-neutral-50 dark:hover:bg-neutral-800"
          >
            <LogOut size={15} /> Sign out
          </button>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/70 dark:border-neutral-800 p-5"
        >
          <div className="flex items-center gap-2 text-sm font-semibold mb-3">
            <Sun size={15} className="text-neutral-400" /> Appearance
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setTheme('light')}
              className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-full border text-sm font-medium transition ${
                theme === 'light'
                  ? 'bg-neutral-900 text-white border-neutral-900 dark:bg-white dark:text-neutral-900 dark:border-white'
                  : 'border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800'
              }`}
            >
              <Sun size={15} /> Light
            </button>
            <button
              onClick={() => setTheme('dark')}
              className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-full border text-sm font-medium transition ${
                theme === 'dark'
                  ? 'bg-neutral-900 text-white border-neutral-900 dark:bg-white dark:text-neutral-900 dark:border-white'
                  : 'border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800'
              }`}
            >
              <Moon size={15} /> Dark
            </button>
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/70 dark:border-neutral-800 p-5"
        >
          <div className="flex items-center gap-2 text-sm font-semibold mb-1">
            <StickyNote size={15} className="text-neutral-400" /> About
          </div>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
            NoteFlow v0.1 · A soft, clean notes app built with React, Firebase, and Tailwind CSS. Press
            <kbd className="mx-1 px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-xs">N</kbd>
            for a new note,
            <kbd className="mx-1 px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-xs">/</kbd>
            to search.
          </p>
          {!configured && (
            <p className="mt-3 text-xs text-amber-700 dark:text-amber-300">
              Firebase is not configured. Add your credentials to <code>.env.local</code> to enable cloud sync.
            </p>
          )}
        </motion.section>

        <p className="text-center text-xs text-neutral-400 pt-2">
          Made with <span className="text-rose-400">♥</span> · NoteFlow
        </p>
      </main>
    </div>
  );
}
