import { useEffect, useMemo, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import {
  Lightbulb,
  Bell,
  Archive,
  Trash2,
  Tag as TagIcon,
  Plus,
  AlignLeft,
  ListChecks,
  Inbox,
} from 'lucide-react';
import { Sidebar } from '@/components/Sidebar';
import { Topbar } from '@/components/Topbar';
import { FAB } from '@/components/FAB';
import { NoteCard } from '@/components/NoteCard';
import { NoteEditor } from '@/components/NoteEditor';
import { Snackbar, type SnackbarItem } from '@/components/Snackbar';
import { EmptyState } from '@/components/EmptyState';
import { useNotes } from '@/contexts/NotesContext';
import { sortNotes, filterNotes } from '@/utils/sort';
import { COLOR_PALETTE, getColorMeta } from '@/utils/color';
import { friendlyFirebaseError } from '@/utils/errors';
import type { NoteType, SortOption, ViewMode, NoteColor } from '@/types';
import { classNames, uid } from '@/utils/helpers';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useDebounce } from '@/hooks/useDebounce';

const VIEW_KEY = 'noteflow-view';
const SORT_KEY = 'noteflow-sort';

export function App() {
  const loc = useLocation();
  const params = useParams();
  const { notes, loading, create, emptyTrashAll, restoreAllTrashed, setErrorHandler } = useNotes();

  const [view, setView] = useState<ViewMode>(() => (localStorage.getItem(VIEW_KEY) as ViewMode) || 'grid');
  const [sort, setSort] = useState<SortOption>(() => (localStorage.getItem(SORT_KEY) as SortOption) || 'updated');
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 200);
  const [openId, setOpenId] = useState<string | null>(null);
  const [snacks, setSnacks] = useState<SnackbarItem[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [filterType, setFilterType] = useState<NoteType | null>(null);
  const [filterColor, setFilterColor] = useState<NoteColor | null>(null);

  useEffect(() => {
    localStorage.setItem(VIEW_KEY, view);
  }, [view]);
  useEffect(() => {
    localStorage.setItem(SORT_KEY, sort);
  }, [sort]);

  useEffect(() => {
    setErrorHandler((err) => onSnack(friendlyFirebaseError(err), undefined, 'error'));
    return () => setErrorHandler(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pageMeta = useMemo(() => {
    if (loc.pathname === '/') return { title: 'Notes', subtitle: 'All your notes in one calm place', kind: 'active' as const };
    if (loc.pathname === '/reminders') return { title: 'Reminders', subtitle: 'Notes with upcoming reminders', kind: 'reminders' as const };
    if (loc.pathname === '/archive') return { title: 'Archive', subtitle: 'Notes you’ve tucked away', kind: 'archive' as const };
    if (loc.pathname === '/trash') return { title: 'Trash', subtitle: 'Deleted notes are auto-purged after 30 days', kind: 'trash' as const };
    if (loc.pathname.startsWith('/label/')) {
      const label = decodeURIComponent(params.label || '');
      return { title: `#${label}`, subtitle: 'All notes with this label', kind: 'label' as const, label };
    }
    return { title: 'NoteFlow', subtitle: '', kind: 'active' as const };
  }, [loc.pathname, params.label]);

  const filtered = useMemo(() => {
    let scope = notes;
    if (pageMeta.kind === 'active') scope = scope.filter((n) => !n.trashed && !n.archived);
    else if (pageMeta.kind === 'reminders') scope = scope.filter((n) => !n.trashed && !n.archived && n.reminderAt !== null);
    else if (pageMeta.kind === 'archive') scope = scope.filter((n) => n.archived && !n.trashed);
    else if (pageMeta.kind === 'trash') scope = scope.filter((n) => n.trashed);
    else if (pageMeta.kind === 'label') scope = scope.filter((n) => !n.trashed && n.labels.includes(pageMeta.label!));

    return filterNotes(scope, debouncedQuery, null, filterColor, filterType, null);
  }, [notes, pageMeta, debouncedQuery, filterColor, filterType]);

  const sorted = useMemo(() => sortNotes(filtered, sort), [filtered, sort]);

  const onCreate = async (type: NoteType = 'text') => {
    try {
      const id = await create(type);
      setOpenId(id);
    } catch (err: any) {
      console.error('Failed to create note:', err);
      onSnack(friendlyFirebaseError(err), undefined, 'error');
    }
  };

  const onSnack = (
    message: string,
    action?: { label: string; onClick: () => void },
    kind: 'success' | 'info' | 'error' = 'success',
  ) => {
    setSnacks((s) => [
      ...s,
      { id: uid(), message, action, kind },
    ]);
  };

  const dismissSnack = (id: string) => setSnacks((s) => s.filter((x) => x.id !== id));

  useKeyboardShortcuts(
    [
      { key: 'n', handler: () => onCreate('text') },
      {
        key: '/',
        handler: () => {
          const input = document.querySelector('input[type="text"][placeholder*="Search"]') as HTMLInputElement | null;
          input?.focus();
        },
      },
      { key: 'Escape', handler: () => { if (openId) setOpenId(null); } },
      { key: 'g', shift: true, handler: () => setView('grid') },
      { key: 'l', shift: true, handler: () => setView('list') },
    ],
    !openId,
  );

  return (
    <div className="min-h-screen flex app-bg text-neutral-900 dark:text-neutral-50">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar
          query={query}
          onQuery={setQuery}
          view={view}
          onView={setView}
          onMenu={() => setSidebarOpen(true)}
          title={pageMeta.title}
          subtitle={pageMeta.subtitle}
        />

        {pageMeta.kind === 'active' && !loading && sorted.length > 0 && (
          <div className="px-3 sm:px-6 pt-3 flex items-center gap-2 overflow-x-auto">
            <FilterChip active={!filterType && !filterColor} onClick={() => { setFilterType(null); setFilterColor(null); }}>
              All
            </FilterChip>
            <FilterChip active={filterType === 'text'} onClick={() => setFilterType(filterType === 'text' ? null : 'text')} icon={AlignLeft}>
              Text
            </FilterChip>
            <FilterChip active={filterType === 'checklist'} onClick={() => setFilterType(filterType === 'checklist' ? null : 'checklist')} icon={ListChecks}>
              Checklist
            </FilterChip>
            {COLOR_PALETTE.filter((c) => c !== 'default').map((c) => (
              <FilterChip
                key={c}
                active={filterColor === c}
                onClick={() => setFilterColor(filterColor === c ? null : c)}
                dot={c}
              >
                {getColorMeta(c).label}
              </FilterChip>
            ))}
            <div className="ml-auto flex items-center gap-1 shrink-0">
              <span className="text-xs text-neutral-500">Sort</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortOption)}
                className="text-xs bg-transparent border border-neutral-200 dark:border-neutral-800 rounded-full px-2 py-1 focus:outline-none"
              >
                <option value="updated">Last edited</option>
                <option value="created">Created</option>
                <option value="title">Title</option>
                <option value="color">Color</option>
              </select>
            </div>
          </div>
        )}

        <main className="flex-1 px-3 sm:px-6 py-4 sm:py-6">
          {loading ? (
            <div
              className={classNames(
                view === 'grid'
                  ? 'columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4'
                  : 'flex flex-col gap-2',
              )}
            >
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="mb-4 break-inside-avoid h-32 rounded-2xl bg-neutral-200/60 dark:bg-neutral-800/60 animate-pulse"
                />
              ))}
            </div>
          ) : sorted.length === 0 ? (
            <EmptyStateForKind
              kind={pageMeta.kind}
              onCreate={onCreate}
              query={debouncedQuery}
            />
          ) : (
            <NotesGrid notes={sorted} view={view} onOpen={(id) => setOpenId(id)} />
          )}

          {pageMeta.kind === 'trash' && sorted.length > 0 && (
            <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 flex gap-2 bg-white dark:bg-neutral-900 shadow-elevated rounded-full p-1 border border-neutral-200/70 dark:border-neutral-800">
              <button
                onClick={() => {
                  restoreAllTrashed();
                  onSnack('All notes restored');
                }}
                className="px-4 py-2 text-sm font-medium rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                Restore all
              </button>
              <button
                onClick={() => {
                  if (confirm('Empty trash? This cannot be undone.')) {
                    emptyTrashAll();
                    onSnack('Trash emptied');
                  }
                }}
                className="px-4 py-2 text-sm font-medium rounded-full text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20"
              >
                Empty trash
              </button>
            </div>
          )}
        </main>
      </div>

      <FAB onCreate={(t) => onCreate(t)} />

      <NoteEditor
        open={!!openId}
        noteId={openId}
        onClose={() => setOpenId(null)}
        onSnack={onSnack}
      />

      <Snackbar items={snacks} onDismiss={dismissSnack} />
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
  icon: Icon,
  dot,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  icon?: any;
  dot?: NoteColor;
}) {
  return (
    <button
      onClick={onClick}
      className={classNames(
        'inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full transition border whitespace-nowrap shrink-0',
        active
          ? 'bg-neutral-900 text-white border-neutral-900 dark:bg-white dark:text-neutral-900 dark:border-white'
          : 'bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-200 border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700',
      )}
    >
      {dot && <span className={classNames('w-2.5 h-2.5 rounded-full border border-black/10', getColorMeta(dot).bg.split(' ').find((x) => x.startsWith('bg-')))} />}
      {Icon && <Icon size={12} />}
      {children}
    </button>
  );
}

function NotesGrid({ notes, view, onOpen }: { notes: any[]; view: ViewMode; onOpen: (id: string) => void }) {
  if (view === 'list') {
    return (
      <div className="flex flex-col gap-2 max-w-3xl">
        {notes.map((n) => (
          <NoteCard key={n.id} note={n} onOpen={onOpen} view="list" />
        ))}
      </div>
    );
  }
  return (
    <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4">
      <AnimatePresence>
        {notes.map((n) => (
          <div key={n.id} className="mb-4 break-inside-avoid">
            <NoteCard note={n} onOpen={onOpen} view="grid" />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}

function EmptyStateForKind({
  kind,
  onCreate,
  query,
}: {
  kind: string;
  onCreate: (type: NoteType) => void;
  query: string;
}) {
  if (query) {
    return (
      <EmptyState
        icon={<Inbox size={28} />}
        title="No matches"
        description={`No notes match "${query}". Try a different search.`}
      />
    );
  }
  if (kind === 'trash') {
    return (
      <EmptyState
        icon={<Trash2 size={26} />}
        title="Trash is empty"
        description="Deleted notes will appear here for 30 days before being permanently removed."
      />
    );
  }
  if (kind === 'archive') {
    return (
      <EmptyState
        icon={<Archive size={26} />}
        title="No archived notes"
        description="Notes you archive will show up here for safekeeping."
      />
    );
  }
  if (kind === 'reminders') {
    return (
      <EmptyState
        icon={<Bell size={26} />}
        title="No reminders"
        description="Add a reminder to any note and it'll show up here."
        action={
          <button
            onClick={() => onCreate('text')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-sm font-medium"
          >
            <Plus size={15} /> New note
          </button>
        }
      />
    );
  }
  if (kind === 'label') {
    return (
      <EmptyState
        icon={<TagIcon size={26} />}
        title="No notes with this label"
        description="Apply this label to a note to see it here."
      />
    );
  }
  return (
    <EmptyState
      icon={<Lightbulb size={28} />}
      title="Your notes will appear here"
      description="Capture thoughts, lists, and ideas. Pin what's important, color the rest."
      action={
        <div className="flex flex-col sm:flex-row gap-2">
          <button
            onClick={() => onCreate('text')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-sm font-medium"
          >
            <AlignLeft size={15} /> New text note
          </button>
          <button
            onClick={() => onCreate('checklist')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-100 text-sm font-medium"
          >
            <ListChecks size={15} /> New checklist
          </button>
        </div>
      }
    />
  );
}
