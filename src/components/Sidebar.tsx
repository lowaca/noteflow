import { motion } from 'framer-motion';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Lightbulb,
  Bell,
  Tag,
  Archive,
  Trash2,
  Settings,
  StickyNote,
} from 'lucide-react';
import { useMemo } from 'react';
import { useNotes } from '@/contexts/NotesContext';
import { classNames } from '@/utils/helpers';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const { notes, labels } = useNotes();
  const loc = useLocation();

  const counts = useMemo(() => {
    const active = notes.filter((n) => !n.trashed && !n.archived);
    const withReminder = active.filter((n) => n.reminderAt !== null);
    const archived = notes.filter((n) => n.archived && !n.trashed);
    const trashed = notes.filter((n) => n.trashed);
    return { active: active.length, reminders: withReminder.length, archived: archived.length, trashed: trashed.length };
  }, [notes]);

  const labelCount = useMemo(() => {
    const m: Record<string, number> = {};
    notes
      .filter((n) => !n.trashed)
      .forEach((n) => n.labels.forEach((l) => (m[l] = (m[l] ?? 0) + 1)));
    return m;
  }, [notes]);

  const item = (to: string, label: string, Icon: any, count?: number, exact = false) => (
    <NavLink
      to={to}
      end={exact}
      onClick={onClose}
      className={({ isActive }) =>
        classNames(
          'group flex items-center gap-3 px-4 py-2.5 rounded-full text-sm font-medium transition-colors',
          isActive
            ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 shadow-soft'
            : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800',
        )
      }
    >
      <Icon size={18} strokeWidth={2} />
      <span className="flex-1 truncate">{label}</span>
      {count !== undefined && count > 0 && (
        <span className="text-xs tabular-nums opacity-70">{count}</span>
      )}
    </NavLink>
  );

  return (
    <>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="lg:hidden fixed inset-0 bg-black/30 backdrop-blur-sm z-30"
        />
      )}
      <motion.aside
        initial={false}
        animate={{ x: 0 }}
        className={classNames(
          'fixed lg:sticky top-0 left-0 z-40 h-screen w-72 shrink-0 border-r border-neutral-200/70 dark:border-neutral-800 bg-white/80 dark:bg-neutral-950/80 backdrop-blur-md p-4 flex flex-col transition-transform',
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        )}
      >
        <div className="flex items-center gap-2 px-2 py-2 mb-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white shadow-soft">
            <StickyNote size={18} />
          </div>
          <div>
            <div className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">NoteFlow</div>
            <div className="text-[11px] text-neutral-500 dark:text-neutral-400">Your calm space</div>
          </div>
        </div>

        <nav className="flex flex-col gap-0.5">
          {item('/', 'Notes', Lightbulb, counts.active, true)}
          {item('/reminders', 'Reminders', Bell, counts.reminders)}
        </nav>

        {labels.length > 0 && (
          <div className="mt-5">
            <div className="px-4 mb-1.5 text-[11px] uppercase tracking-wider font-semibold text-neutral-500 dark:text-neutral-400 flex items-center gap-1.5">
              <Tag size={12} /> Labels
            </div>
            <nav className="flex flex-col gap-0.5">
              {labels.map((l) => (
                <NavLink
                  key={l}
                  to={`/label/${encodeURIComponent(l)}`}
                  onClick={onClose}
                  className={({ isActive }) =>
                    classNames(
                      'group flex items-center gap-3 px-4 py-2 rounded-full text-sm font-medium transition-colors',
                      isActive || loc.pathname === `/label/${encodeURIComponent(l)}`
                        ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-50'
                        : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100/70 dark:hover:bg-neutral-800/60',
                    )
                  }
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 dark:bg-neutral-500" />
                  <span className="flex-1 truncate">{l}</span>
                  {labelCount[l] > 0 && (
                    <span className="text-xs tabular-nums opacity-70">{labelCount[l]}</span>
                  )}
                </NavLink>
              ))}
            </nav>
          </div>
        )}

        <div className="mt-5">
          <nav className="flex flex-col gap-0.5">
            {item('/archive', 'Archive', Archive, counts.archived)}
            {item('/trash', 'Trash', Trash2, counts.trashed)}
          </nav>
        </div>

        <div className="mt-auto pt-3">
          <NavLink
            to="/settings"
            onClick={onClose}
            className={({ isActive }) =>
              classNames(
                'flex items-center gap-3 px-4 py-2.5 rounded-full text-sm font-medium transition-colors',
                isActive
                  ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-50'
                  : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100/70 dark:hover:bg-neutral-800/60',
              )
            }
          >
            <Settings size={18} />
            Settings
          </NavLink>
          <div className="px-4 pt-3 pb-1 text-[11px] text-neutral-400 dark:text-neutral-600">
            Press <kbd className="px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300">N</kbd> for a new note
          </div>
        </div>
      </motion.aside>
    </>
  );
}
