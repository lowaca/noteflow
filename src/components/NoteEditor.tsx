import { useEffect, useRef, useState } from 'react';
import {
  Pin,
  Archive,
  ArchiveRestore,
  Trash2,
  Palette,
  Tag as TagIcon,
  Bell,
  X,
  Plus,
  Check,
  Download,
  Printer,
  Copy,
  ListChecks,
  AlignLeft,
  MoreVertical,
} from 'lucide-react';
import { Modal } from './Modal';
import { useNotes } from '@/contexts/NotesContext';
import { COLOR_PALETTE, getColorMeta } from '@/utils/color';
import { exportNoteAsMarkdown, printNote } from '@/utils/export';
import { formatReminder } from '@/utils/date';
import { uid, debounce, classNames } from '@/utils/helpers';
import type { Note, NoteType } from '@/types';

interface NoteEditorProps {
  open: boolean;
  noteId: string | null;
  onClose: () => void;
  onSnack: (message: string, action?: { label: string; onClick: () => void }) => void;
}

export function NoteEditor({ open, noteId, onClose, onSnack }: NoteEditorProps) {
  const { notes, patch, trash, togglePin, toggleArchive, duplicate, setColor, addLabel, removeLabel } = useNotes();
  const note = notes.find((n) => n.id === noteId) || null;
  const [draft, setDraft] = useState<Note | null>(note);
  const [newLabel, setNewLabel] = useState('');
  const [showColor, setShowColor] = useState(false);
  const [showLabel, setShowLabel] = useState(false);
  const [showReminder, setShowReminder] = useState(false);
  const [showMore, setShowMore] = useState(false);
  const lastSavedRef = useRef<string>('');
  const debouncedSave = useRef(debounce((p: Note) => patch(p.id, p), 600));

  useEffect(() => {
    setDraft(note);
    lastSavedRef.current = '';
  }, [noteId]);

  useEffect(() => {
    if (!draft) return;
    const key = JSON.stringify({
      t: draft.title,
      c: draft.content,
      ch: draft.checklist,
      co: draft.color,
      l: draft.labels,
      r: draft.reminderAt,
    });
    if (key !== lastSavedRef.current) {
      lastSavedRef.current = key;
      debouncedSave.current(draft);
    }
  }, [draft?.title, draft?.content, draft?.checklist, draft?.color, draft?.labels, draft?.reminderAt, draft]);

  if (!draft) {
    return (
      <Modal open={open} onClose={onClose} size="lg">
        <div className="p-12 text-center text-neutral-500">Loading…</div>
      </Modal>
    );
  }

  const meta = getColorMeta(draft.color);
  const update = (p: Partial<Note>) => setDraft((d) => (d ? { ...d, ...p } : d));

  const setType = (type: NoteType) => {
    if (type === 'checklist' && draft.type !== 'checklist') {
      update({
        type: 'checklist',
        checklist:
          draft.checklist.length > 0
            ? draft.checklist
            : [{ id: uid(), text: '', done: false }],
      });
    } else if (type === 'text') {
      update({ type: 'text' });
    }
  };

  const toggleCheck = (id: string) =>
    update({ checklist: draft.checklist.map((i) => (i.id === id ? { ...i, done: !i.done } : i)) });
  const editCheck = (id: string, text: string) =>
    update({ checklist: draft.checklist.map((i) => (i.id === id ? { ...i, text } : i)) });
  const removeCheck = (id: string) =>
    update({ checklist: draft.checklist.filter((i) => i.id !== id) });
  const addCheck = () =>
    update({ checklist: [...draft.checklist, { id: uid(), text: '', done: false }] });

  const handleDelete = () => {
    trash(draft.id);
    onSnack('Note moved to Trash', {
      label: 'Undo',
      onClick: () => patch(draft.id, { trashed: false }),
    });
    onClose();
  };

  const handleArchive = () => {
    toggleArchive(draft.id);
    onSnack(draft.archived ? 'Note unarchived' : 'Note archived');
    onClose();
  };

  const handleDuplicate = () => {
    duplicate(draft.id);
    onSnack('Note duplicated');
  };

  const closeAll = () => {
    setShowColor(false);
    setShowLabel(false);
    setShowReminder(false);
    setShowMore(false);
  };

  return (
    <Modal open={open} onClose={onClose} size="lg">
      <ClickAway onAway={closeAll}>
        <div className={classNames('flex flex-col h-full max-h-[90vh] transition-colors', meta.bg, meta.text)}>
          <div className="flex items-center gap-1 px-2 sm:px-4 py-2 border-b border-black/5 dark:border-white/5">
            <button
              onClick={() => togglePin(draft.id)}
              className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10"
              title={draft.pinned ? 'Unpin' : 'Pin'}
            >
              {draft.pinned ? <Pin size={16} fill="currentColor" className="text-amber-500" /> : <Pin size={16} />}
            </button>
            <div className="hidden sm:flex bg-black/5 dark:bg-white/10 rounded-full p-0.5">
              <button
                onClick={() => setType('text')}
                className={classNames(
                  'px-3 py-1 rounded-full text-xs font-medium transition flex items-center gap-1.5',
                  draft.type === 'text' ? 'bg-white dark:bg-neutral-700 shadow-soft' : 'opacity-70 hover:opacity-100',
                )}
              >
                <AlignLeft size={12} /> Text
              </button>
              <button
                onClick={() => setType('checklist')}
                className={classNames(
                  'px-3 py-1 rounded-full text-xs font-medium transition flex items-center gap-1.5',
                  draft.type === 'checklist' ? 'bg-white dark:bg-neutral-700 shadow-soft' : 'opacity-70 hover:opacity-100',
                )}
              >
                <ListChecks size={12} /> Checklist
              </button>
            </div>

            <div className="ml-auto flex items-center gap-0.5">
              <div className="relative">
                <button
                  onClick={() => { setShowColor((o) => !o); setShowLabel(false); setShowReminder(false); setShowMore(false); }}
                  className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10"
                  title="Color"
                >
                  <Palette size={16} />
                </button>
                {showColor && (
                  <div className="absolute right-0 mt-1 bg-white dark:bg-neutral-900 border border-neutral-200/70 dark:border-neutral-800 shadow-elevated rounded-full p-1.5 flex gap-1 z-10">
                    {COLOR_PALETTE.map((c) => (
                      <button
                        key={c}
                        onClick={() => { setColor(draft.id, c); update({ color: c }); setShowColor(false); }}
                        className={classNames(
                          'w-5 h-5 rounded-full border border-neutral-300/60 dark:border-neutral-700 hover:scale-110 transition',
                          getColorMeta(c).bg.split(' ').find((x) => x.startsWith('bg-')) || 'bg-white',
                          draft.color === c && 'ring-2 ring-brand-400',
                        )}
                        title={getColorMeta(c).label}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="relative">
                <button
                  onClick={() => { setShowLabel((o) => !o); setShowColor(false); setShowReminder(false); setShowMore(false); }}
                  className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10"
                  title="Labels"
                >
                  <TagIcon size={16} />
                </button>
                {showLabel && (
                  <div className="absolute right-0 mt-1 w-64 bg-white dark:bg-neutral-900 border border-neutral-200/70 dark:border-neutral-800 shadow-elevated rounded-2xl p-2 z-10">
                    <div className="flex flex-wrap gap-1 mb-2 max-h-32 overflow-y-auto">
                      {draft.labels.length === 0 && (
                        <p className="text-xs text-neutral-500 px-2 py-1">No labels yet</p>
                      )}
                      {draft.labels.map((l) => (
                        <span
                          key={l}
                          className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-neutral-100 dark:bg-neutral-800"
                        >
                          {l}
                          <button
                            onClick={() => {
                              removeLabel(draft.id, l);
                              update({ labels: draft.labels.filter((x) => x !== l) });
                            }}
                            className="text-neutral-500 hover:text-rose-500"
                          >
                            <X size={11} />
                          </button>
                        </span>
                      ))}
                    </div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const v = newLabel.trim();
                        if (!v) return;
                        if (!draft.labels.includes(v)) {
                          addLabel(draft.id, v);
                          update({ labels: [...draft.labels, v] });
                        }
                        setNewLabel('');
                      }}
                      className="flex gap-1"
                    >
                      <input
                        value={newLabel}
                        onChange={(e) => setNewLabel(e.target.value)}
                        placeholder="Add label…"
                        autoFocus
                        className="flex-1 text-sm px-3 py-1.5 rounded-full bg-neutral-100 dark:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-brand-400/40"
                      />
                      <button type="submit" className="px-3 py-1.5 rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-xs font-medium">
                        Add
                      </button>
                    </form>
                  </div>
                )}
              </div>

              <div className="relative">
                <button
                  onClick={() => { setShowReminder((o) => !o); setShowColor(false); setShowLabel(false); setShowMore(false); }}
                  className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10"
                  title="Reminder"
                >
                  <Bell size={16} />
                </button>
                {showReminder && (
                  <div className="absolute right-0 mt-1 w-64 bg-white dark:bg-neutral-900 border border-neutral-200/70 dark:border-neutral-800 shadow-elevated rounded-2xl p-2 z-10">
                    <p className="text-xs text-neutral-500 px-2 py-1 mb-1">
                      {draft.reminderAt ? `Reminder: ${formatReminder(draft.reminderAt)}` : 'No reminder set'}
                    </p>
                    <div className="flex flex-col gap-1">
                      {[
                        { label: 'Later today', ms: 4 * 60 * 60 * 1000 },
                        { label: 'Tomorrow', ms: 24 * 60 * 60 * 1000 },
                        { label: 'Next week', ms: 7 * 24 * 60 * 60 * 1000 },
                      ].map((opt) => (
                        <button
                          key={opt.label}
                          onClick={() => {
                            const ts = Date.now() + opt.ms;
                            update({ reminderAt: ts });
                            setShowReminder(false);
                          }}
                          className="text-left text-sm px-3 py-1.5 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800"
                        >
                          {opt.label}
                        </button>
                      ))}
                      <label className="text-sm px-3 py-1.5 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer block">
                        Pick a date…
                        <input
                          type="datetime-local"
                          className="block mt-1 text-xs bg-transparent"
                          onChange={(e) => {
                            if (e.target.value) {
                              update({ reminderAt: new Date(e.target.value).getTime() });
                              setShowReminder(false);
                            }
                          }}
                        />
                      </label>
                      {draft.reminderAt && (
                        <button
                          onClick={() => { update({ reminderAt: null }); setShowReminder(false); }}
                          className="text-left text-sm px-3 py-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20"
                        >
                          Remove reminder
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="relative">
                <button
                  onClick={() => { setShowMore((o) => !o); setShowColor(false); setShowLabel(false); setShowReminder(false); }}
                  className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10"
                  title="More"
                >
                  <MoreVertical size={16} />
                </button>
                {showMore && (
                  <div className="absolute right-0 mt-1 w-48 bg-white dark:bg-neutral-900 border border-neutral-200/70 dark:border-neutral-800 shadow-elevated rounded-2xl py-1 z-10">
                    <button
                      onClick={() => { handleDuplicate(); setShowMore(false); }}
                      className="w-full text-left px-3 py-1.5 text-sm hover:bg-neutral-50 dark:hover:bg-neutral-800 flex items-center gap-2"
                    >
                      <Copy size={14} /> Duplicate
                    </button>
                    <button
                      onClick={() => { exportNoteAsMarkdown(draft); setShowMore(false); }}
                      className="w-full text-left px-3 py-1.5 text-sm hover:bg-neutral-50 dark:hover:bg-neutral-800 flex items-center gap-2"
                    >
                      <Download size={14} /> Export .md
                    </button>
                    <button
                      onClick={() => { printNote(draft); setShowMore(false); }}
                      className="w-full text-left px-3 py-1.5 text-sm hover:bg-neutral-50 dark:hover:bg-neutral-800 flex items-center gap-2"
                    >
                      <Printer size={14} /> Print / PDF
                    </button>
                    <div className="border-t border-neutral-100 dark:border-neutral-800 my-1" />
                    <button
                      onClick={() => { handleArchive(); setShowMore(false); }}
                      className="w-full text-left px-3 py-1.5 text-sm hover:bg-neutral-50 dark:hover:bg-neutral-800 flex items-center gap-2"
                    >
                      {draft.archived ? <ArchiveRestore size={14} /> : <Archive size={14} />}
                      {draft.archived ? 'Unarchive' : 'Archive'}
                    </button>
                    <button
                      onClick={() => { handleDelete(); setShowMore(false); }}
                      className="w-full text-left px-3 py-1.5 text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 flex items-center gap-2"
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5 sm:p-6">
            <input
              value={draft.title}
              onChange={(e) => update({ title: e.target.value })}
              placeholder="Title"
              className="w-full bg-transparent text-2xl sm:text-3xl font-semibold placeholder:text-neutral-400 focus:outline-none mb-3"
            />
            {draft.type === 'text' ? (
              <textarea
                value={draft.content}
                onChange={(e) => update({ content: e.target.value })}
                placeholder="Take a note…"
                className="w-full bg-transparent text-base leading-relaxed placeholder:text-neutral-400 focus:outline-none resize-none min-h-[40vh]"
              />
            ) : (
              <div className="space-y-1.5">
                {draft.checklist.map((item) => (
                  <div key={item.id} className="group flex items-center gap-2">
                    <button
                      onClick={() => toggleCheck(item.id)}
                      className={classNames(
                        'w-4 h-4 rounded-sm border-2 shrink-0 transition flex items-center justify-center',
                        item.done
                          ? 'bg-neutral-900 border-neutral-900 dark:bg-white dark:border-white'
                          : 'border-neutral-400 dark:border-neutral-500 hover:border-neutral-700',
                      )}
                    >
                      {item.done && <Check size={10} className="text-white dark:text-neutral-900" strokeWidth={3} />}
                    </button>
                    <input
                      value={item.text}
                      onChange={(e) => editCheck(item.id, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addCheck();
                        }
                        if (e.key === 'Backspace' && item.text === '') {
                          e.preventDefault();
                          removeCheck(item.id);
                        }
                      }}
                      placeholder="List item"
                      className={classNames(
                        'flex-1 bg-transparent text-base placeholder:text-neutral-400 focus:outline-none',
                        item.done && 'line-through text-neutral-500',
                      )}
                    />
                    <button
                      onClick={() => removeCheck(item.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded text-neutral-400 hover:text-rose-500 transition"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
                <button
                  onClick={addCheck}
                  className="flex items-center gap-1.5 text-sm text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-100 px-1.5 py-1 rounded transition"
                >
                  <Plus size={14} /> Add item
                </button>
              </div>
            )}
          </div>
        </div>
      </ClickAway>
    </Modal>
  );
}

function ClickAway({ children, onAway }: { children: React.ReactNode; onAway: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onAway();
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [onAway]);
  return <div ref={ref}>{children}</div>;
}
