import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { ChecklistItem, Note, NoteColor, NoteType } from '@/types';
import { useAuth, signInDemo, signOutDemo } from './AuthContext';
import {
  createNote,
  deleteNoteForever,
  emptyTrash,
  observeNotes,
  restoreAll,
  updateNote,
} from '@/firebase/firestore';
import { uid } from '@/utils/helpers';

interface NotesCtx {
  notes: Note[];
  loading: boolean;
  labels: string[];
  create: (type?: NoteType) => Promise<string>;
  patch: (id: string, patch: Partial<Note>) => Promise<void>;
  remove: (id: string) => Promise<void>;
  togglePin: (id: string) => Promise<void>;
  toggleArchive: (id: string) => Promise<void>;
  trash: (id: string) => Promise<void>;
  restore: (id: string) => Promise<void>;
  duplicate: (id: string) => Promise<string | null>;
  toggleChecklistItem: (id: string, itemId: string) => Promise<void>;
  addChecklistItem: (id: string, text: string) => Promise<void>;
  removeChecklistItem: (id: string, itemId: string) => Promise<void>;
  renameChecklistItem: (id: string, itemId: string, text: string) => Promise<void>;
  reorderChecklist: (id: string, items: ChecklistItem[]) => Promise<void>;
  setColor: (id: string, color: NoteColor) => Promise<void>;
  emptyTrashAll: () => Promise<void>;
  restoreAllTrashed: () => Promise<void>;
  addLabel: (id: string, label: string) => Promise<void>;
  removeLabel: (id: string, label: string) => Promise<void>;
  setErrorHandler: (handler: (err: Error) => void) => void;
}

const NotesContext = createContext<NotesCtx | undefined>(undefined);

const DEMO_KEY = 'noteflow-demo-notes';

function loadDemo(): Note[] {
  try {
    const raw = localStorage.getItem(DEMO_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return seedDemo();
}

function saveDemo(notes: Note[]) {
  localStorage.setItem(DEMO_KEY, JSON.stringify(notes));
}

function seedDemo(): Note[] {
  const now = Date.now();
  return [
    {
      id: uid(),
      type: 'text',
      title: 'Welcome to NoteFlow',
      content:
        'A soft, clean notes app. Click anywhere on this card to edit. Try the palette, labels, and pin to keep it on top.',
      checklist: [],
      images: [],
      color: 'sky',
      labels: ['getting-started'],
      pinned: true,
      archived: false,
      trashed: false,
      reminderAt: null,
      createdAt: now - 60_000,
      updatedAt: now - 60_000,
      userId: 'demo-user',
    },
    {
      id: uid(),
      type: 'checklist',
      title: 'Today',
      content: '',
      checklist: [
        { id: uid(), text: 'Plan the day', done: true },
        { id: uid(), text: 'Take a walk', done: false },
        { id: uid(), text: 'Read 20 pages', done: false },
      ],
      images: [],
      color: 'mint',
      labels: ['daily'],
      pinned: false,
      archived: false,
      trashed: false,
      reminderAt: null,
      createdAt: now - 120_000,
      updatedAt: now - 30_000,
      userId: 'demo-user',
    },
    {
      id: uid(),
      type: 'text',
      title: 'Ideas',
      content: '- Ship small things\n- Soft, calm UI\n- Keyboard first',
      checklist: [],
      images: [],
      color: 'peach',
      labels: ['work'],
      pinned: false,
      archived: false,
      trashed: false,
      reminderAt: null,
      createdAt: now - 30_000,
      updatedAt: now - 30_000,
      userId: 'demo-user',
    },
  ];
}

export function NotesProvider({ children }: { children: ReactNode }) {
  const { user, demoMode } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const unsubRef = useRef<(() => void) | null>(null);
  const errorHandlerRef = useRef<((err: Error) => void) | null>(null);

  const reportError = (err: any) => {
    console.error('[NotesContext]', err);
    errorHandlerRef.current?.(err instanceof Error ? err : new Error(String(err?.message || err)));
  };

  const setErrorHandler = (handler: (err: Error) => void) => {
    errorHandlerRef.current = handler;
  };

  useEffect(() => {
    setLoading(true);
    if (demoMode) {
      if (!user) {
        setNotes([]);
        setLoading(false);
        return;
      }
      setNotes(loadDemo());
      setLoading(false);
      return;
    }
    if (!user) {
      setNotes([]);
      setLoading(false);
      return;
    }

    const subscribe = () => {
      unsubRef.current?.();
      unsubRef.current = observeNotes(
        user.uid,
        (n) => {
          setNotes(n);
          setLoading(false);
        },
        (err) => {
          setLoading(false);
          reportError(err);
          // auto-retry after 5s on transient errors
          setTimeout(() => {
            if (errorHandlerRef.current) subscribe();
          }, 5000);
        },
      );
    };
    subscribe();

    return () => unsubRef.current?.();
  }, [user, demoMode]);

  useEffect(() => {
    if (demoMode && user) saveDemo(notes);
  }, [notes, demoMode, user]);

  const labels = useMemo(() => {
    const set = new Set<string>();
    notes.forEach((n) => n.labels.forEach((l) => set.add(l)));
    return Array.from(set).sort();
  }, [notes]);

  const wrap = async (id: string, patch: Partial<Note>) => {
    if (demoMode) {
      setNotes((prev) =>
        prev.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: Date.now() } : n)),
      );
      return;
    }
    try {
      await updateNote(user!.uid, id, patch);
    } catch (err) {
      reportError(err);
      throw err;
    }
  };

  const create: NotesCtx['create'] = async (type = 'text') => {
    const note: Omit<Note, 'id' | 'createdAt' | 'updatedAt' | 'userId'> = {
      type,
      title: '',
      content: '',
      checklist: type === 'checklist' ? [{ id: uid(), text: '', done: false }] : [],
      images: [],
      color: 'default',
      labels: [],
      pinned: false,
      archived: false,
      trashed: false,
      reminderAt: null,
    };
    if (demoMode) {
      const newNote: Note = {
        ...note,
        id: uid(),
        createdAt: Date.now(),
        updatedAt: Date.now(),
        userId: 'demo-user',
      };
      setNotes((p) => [newNote, ...p]);
      return newNote.id;
    }
    try {
      const ref = await createNote(user!.uid, note);
      return ref.id;
    } catch (err) {
      reportError(err);
      throw err;
    }
  };

  const patch: NotesCtx['patch'] = async (id, p) => wrap(id, p);
  const remove: NotesCtx['remove'] = async (id) => {
    if (demoMode) {
      setNotes((p) => p.filter((n) => n.id !== id));
      return;
    }
    try {
      await deleteNoteForever(user!.uid, id);
    } catch (err) {
      reportError(err);
      throw err;
    }
  };
  const togglePin: NotesCtx['togglePin'] = async (id) => {
    const n = notes.find((x) => x.id === id);
    if (!n) return;
    await wrap(id, { pinned: !n.pinned });
  };
  const toggleArchive: NotesCtx['toggleArchive'] = async (id) => {
    const n = notes.find((x) => x.id === id);
    if (!n) return;
    await wrap(id, { archived: !n.archived });
  };
  const trash: NotesCtx['trash'] = async (id) => wrap(id, { trashed: true });
  const restore: NotesCtx['restore'] = async (id) =>
    wrap(id, { trashed: false, archived: false });
  const duplicate: NotesCtx['duplicate'] = async (id) => {
    const n = notes.find((x) => x.id === id);
    if (!n) return null;
    if (demoMode) {
      const copy: Note = {
        ...n,
        id: uid(),
        title: n.title + ' (copy)',
        pinned: false,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        checklist: n.checklist.map((i) => ({ ...i, id: uid() })),
      };
      setNotes((p) => [copy, ...p]);
      return copy.id;
    }
    try {
      const ref = await createNote(user!.uid, {
        ...n,
        pinned: false,
        checklist: n.checklist.map((i) => ({ ...i, id: uid() })),
      });
      return ref.id;
    } catch (err) {
      reportError(err);
      return null;
    }
  };
  const toggleChecklistItem: NotesCtx['toggleChecklistItem'] = async (id, itemId) => {
    const n = notes.find((x) => x.id === id);
    if (!n) return;
    const checklist = n.checklist.map((i) =>
      i.id === itemId ? { ...i, done: !i.done } : i,
    );
    await wrap(id, { checklist });
  };
  const addChecklistItem: NotesCtx['addChecklistItem'] = async (id, text) => {
    const n = notes.find((x) => x.id === id);
    if (!n) return;
    const checklist = [...n.checklist, { id: uid(), text, done: false }];
    await wrap(id, { checklist });
  };
  const removeChecklistItem: NotesCtx['removeChecklistItem'] = async (id, itemId) => {
    const n = notes.find((x) => x.id === id);
    if (!n) return;
    await wrap(id, { checklist: n.checklist.filter((i) => i.id !== itemId) });
  };
  const renameChecklistItem: NotesCtx['renameChecklistItem'] = async (id, itemId, text) => {
    const n = notes.find((x) => x.id === id);
    if (!n) return;
    const checklist = n.checklist.map((i) => (i.id === itemId ? { ...i, text } : i));
    await wrap(id, { checklist });
  };
  const reorderChecklist: NotesCtx['reorderChecklist'] = async (id, items) => {
    await wrap(id, { checklist: items });
  };
  const setColor: NotesCtx['setColor'] = async (id, color) => wrap(id, { color });
  const emptyTrashAll: NotesCtx['emptyTrashAll'] = async () => {
    const ids = notes.filter((n) => n.trashed).map((n) => n.id);
    if (demoMode) {
      setNotes((p) => p.filter((n) => !n.trashed));
      return;
    }
    try {
      await emptyTrash(user!.uid, ids);
    } catch (err) {
      reportError(err);
      throw err;
    }
  };
  const restoreAllTrashed: NotesCtx['restoreAllTrashed'] = async () => {
    const ids = notes.filter((n) => n.trashed).map((n) => n.id);
    if (demoMode) {
      setNotes((p) => p.map((n) => (n.trashed ? { ...n, trashed: false, archived: false } : n)));
      return;
    }
    try {
      await restoreAll(user!.uid, ids);
    } catch (err) {
      reportError(err);
      throw err;
    }
  };
  const addLabel: NotesCtx['addLabel'] = async (id, label) => {
    const n = notes.find((x) => x.id === id);
    if (!n || n.labels.includes(label)) return;
    await wrap(id, { labels: [...n.labels, label] });
  };
  const removeLabel: NotesCtx['removeLabel'] = async (id, label) => {
    const n = notes.find((x) => x.id === id);
    if (!n) return;
    await wrap(id, { labels: n.labels.filter((l) => l !== label) });
  };

  const value: NotesCtx = {
    notes,
    loading,
    labels,
    create,
    patch,
    remove,
    togglePin,
    toggleArchive,
    trash,
    restore,
    duplicate,
    toggleChecklistItem,
    addChecklistItem,
    removeChecklistItem,
    renameChecklistItem,
    reorderChecklist,
    setColor,
    emptyTrashAll,
    restoreAllTrashed,
    addLabel,
    removeLabel,
    setErrorHandler,
  };

  return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>;
}

export function useNotes() {
  const ctx = useContext(NotesContext);
  if (!ctx) throw new Error('useNotes must be used within NotesProvider');
  return ctx;
}

export { signInDemo, signOutDemo };
