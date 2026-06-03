import { Menu, Search, LayoutGrid, List, Moon, Sun, LogOut, User, CloudOff, Cloud } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth, signOutDemo } from '@/contexts/AuthContext';
import { signOut as fbSignOut } from '@/firebase/auth';
import { isConfigured } from '@/firebase/config';
import type { ViewMode } from '@/types';

interface TopbarProps {
  query: string;
  onQuery: (q: string) => void;
  view: ViewMode;
  onView: (v: ViewMode) => void;
  onMenu: () => void;
  title: string;
  subtitle?: string;
}

export function Topbar({ query, onQuery, view, onView, onMenu, title, subtitle }: TopbarProps) {
  const { theme, toggle } = useTheme();
  const { user, demoMode } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const nav = useNavigate();

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const initials = (user?.displayName || user?.email || '?').slice(0, 1).toUpperCase();

  return (
    <header className="sticky top-0 z-20 bg-white/70 dark:bg-neutral-950/70 backdrop-blur-md border-b border-neutral-200/60 dark:border-neutral-800/60">
      <div className="flex items-center gap-2 sm:gap-3 px-3 sm:px-6 h-16">
        <button
          onClick={onMenu}
          className="lg:hidden p-2 -ml-1 rounded-full text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>

        <div className="min-w-0 flex-1">
          <h1 className="text-base sm:text-lg font-semibold text-neutral-900 dark:text-neutral-50 truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="text-[11px] sm:text-xs text-neutral-500 dark:text-neutral-400 truncate">{subtitle}</p>
          )}
        </div>

        <div className="hidden sm:flex items-center flex-1 max-w-md mx-2">
          <div className="relative w-full">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
            />
            <input
              type="text"
              placeholder="Search notes… (press / to focus)"
              value={query}
              onChange={(e) => onQuery(e.target.value)}
              className="w-full pl-10 pr-3 py-2 rounded-full bg-neutral-100 dark:bg-neutral-800/70 text-sm text-neutral-800 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-400/40 focus:bg-white dark:focus:bg-neutral-900 transition"
            />
          </div>
        </div>

        <div className="flex items-center gap-1">
          <div
            className="hidden sm:flex items-center gap-1 text-[10px] font-medium px-2 py-1 rounded-full"
            title={isConfigured ? 'Connected to Firebase' : 'Demo mode — notes stored locally'}
          >
            {isConfigured ? (
              <>
                <Cloud size={12} className="text-emerald-500" />
                <span className="text-emerald-700 dark:text-emerald-400">Synced</span>
              </>
            ) : (
              <>
                <CloudOff size={12} className="text-amber-500" />
                <span className="text-amber-700 dark:text-amber-400">Demo</span>
              </>
            )}
          </div>

          <div className="hidden sm:flex bg-neutral-100 dark:bg-neutral-800 rounded-full p-0.5">
            <button
              onClick={() => onView('grid')}
              className={`p-1.5 rounded-full transition ${
                view === 'grid'
                  ? 'bg-white dark:bg-neutral-700 shadow-soft text-neutral-900 dark:text-neutral-50'
                  : 'text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-200'
              }`}
              aria-label="Grid view"
            >
              <LayoutGrid size={16} />
            </button>
            <button
              onClick={() => onView('list')}
              className={`p-1.5 rounded-full transition ${
                view === 'list'
                  ? 'bg-white dark:bg-neutral-700 shadow-soft text-neutral-900 dark:text-neutral-50'
                  : 'text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-200'
              }`}
              aria-label="List view"
            >
              <List size={16} />
            </button>
          </div>

          <button
            onClick={toggle}
            className="p-2 rounded-full text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <div className="relative" ref={ref}>
            <button
              onClick={() => setOpen((o) => !o)}
              className="ml-1 w-9 h-9 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-white flex items-center justify-center text-sm font-semibold shadow-soft hover:shadow-card transition"
              aria-label="Account"
            >
              {initials}
            </button>
            {open && (
              <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/70 dark:border-neutral-800 shadow-elevated py-1.5 overflow-hidden">
                <div className="px-4 py-3 border-b border-neutral-100 dark:border-neutral-800">
                  <div className="flex items-center gap-2 text-sm font-medium text-neutral-800 dark:text-neutral-100">
                    <User size={14} />
                    {user?.displayName || 'You'}
                  </div>
                  <div className="text-xs text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                    {user?.email}
                  </div>
                  {demoMode && (
                    <div className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-amber-700 bg-amber-50 dark:bg-amber-900/30 dark:text-amber-300 px-2 py-0.5 rounded-full">
                      Demo mode
                    </div>
                  )}
                </div>
                <button
                  onClick={async () => {
                    setOpen(false);
                    if (demoMode) signOutDemo();
                    else await fbSignOut();
                    nav('/login');
                  }}
                  className="w-full text-left px-4 py-2.5 text-sm text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 flex items-center gap-2"
                >
                  <LogOut size={15} /> Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="sm:hidden px-3 pb-3">
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            placeholder="Search notes…"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            className="w-full pl-10 pr-3 py-2 rounded-full bg-neutral-100 dark:bg-neutral-800/70 text-sm text-neutral-800 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-400/40 focus:bg-white dark:focus:bg-neutral-900 transition"
          />
        </div>
      </div>
    </header>
  );
}
