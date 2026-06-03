import { motion } from 'framer-motion';
import {
  Pin,
  PinOff,
  Archive,
  ArchiveRestore,
  Trash2,
  MoreVertical,
  Copy,
  Palette,
  Tag as TagIcon,
  Bell,
  BellOff,
  Plus,
  Check,
} from 'lucide-react';
import { forwardRef, useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { useNotes } from '@/contexts/NotesContext';
import { COLOR_PALETTE, getColorMeta } from '@/utils/color';
import { formatRelative, formatReminder } from '@/utils/date';
import type { Note } from '@/types';
import { classNames } from '@/utils/helpers';

interface NoteCardProps {
  note: Note;
  onOpen: (id: string) => void;
  view: 'grid' | 'list';
}

type PopoverKind = 'menu' | 'palette' | 'labels' | null;

export function NoteCard({ note, onOpen, view }: NoteCardProps) {
  const { togglePin, toggleArchive, trash, duplicate, setColor, patch, removeLabel, addLabel } = useNotes();
  const [openPopover, setOpenPopover] = useState<PopoverKind>(null);
  const [newLabel, setNewLabel] = useState('');
  const [popoverPos, setPopoverPos] = useState<{ top: number; left: number } | null>(null);

  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const paletteBtnRef = useRef<HTMLButtonElement>(null);
  const labelsBtnRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const meta = getColorMeta(note.color);
  const isList = view === 'list';

  const openAt = (kind: PopoverKind, btn: HTMLButtonElement | null) => {
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    setPopoverPos({
      top: r.bottom + 6,
      left: Math.max(8, r.right - 220),
    });
    setOpenPopover(kind);
  };

  useEffect(() => {
    if (!openPopover) return;
    const onPointer = (e: MouseEvent | TouchEvent) => {
      const t = e.target as Node;
      if (popoverRef.current?.contains(t)) return;
      if (menuBtnRef.current?.contains(t)) return;
      if (paletteBtnRef.current?.contains(t)) return;
      if (labelsBtnRef.current?.contains(t)) return;
      setOpenPopover(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenPopover(null);
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('touchstart', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('touchstart', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [openPopover]);

  useEffect(() => {
    if (!openPopover) return;
    const onScroll = () => setOpenPopover(null);
    window.addEventListener('scroll', onScroll, true);
    return () => window.removeEventListener('scroll', onScroll, true);
  }, [openPopover]);

  const doneCount = note.checklist.filter((i) => i.done).length;
  const totalCount = note.checklist.length;
  const checklistProgress =
    note.type === 'checklist' && totalCount > 0 ? (doneCount / totalCount) * 100 : 0;

  const popoverStyle: CSSProperties = popoverPos
    ? { top: popoverPos.top, left: popoverPos.left }
    : { top: -9999, left: -9999 };

  return (
    <motion.div
      layout
      whileHover={{ y: -2 }}
      transition={{ duration: 0.15 }}
      onClick={() => onOpen(note.id)}
      className={classNames(
        'group relative cursor-pointer rounded-2xl border transition-all duration-200 overflow-hidden',
        'shadow-soft hover:shadow-card',
        meta.bg,
        meta.border,
        isList ? 'flex items-stretch' : 'flex flex-col',
      )}
    >
      {note.pinned && (
        <div
          className="absolute top-2.5 right-2.5 z-10 w-6 h-6 rounded-full bg-amber-100/90 dark:bg-amber-900/50 text-amber-600 dark:text-amber-300 flex items-center justify-center shadow-soft backdrop-blur-sm"
          title="Pinned"
        >
          <Pin size={11} fill="currentColor" />
        </div>
      )}

      <div className={classNames('flex-1 min-w-0 p-4', isList && 'pr-2')}>
        {note.title && (
          <h3
            className={classNames(
              'font-semibold text-neutral-900 dark:text-neutral-50 mb-1.5 break-words text-[15px] leading-snug',
              !isList && 'line-clamp-2',
            )}
          >
            {note.title}
          </h3>
        )}

        {note.type === 'checklist' ? (
          <>
            <div className="space-y-1.5">
              {(isList ? note.checklist.slice(0, 4) : note.checklist.slice(0, 6)).map((item) => (
                <div key={item.id} className="flex items-start gap-2 text-[13px] leading-snug">
                  <span
                    className={classNames(
                      'mt-0.5 w-3.5 h-3.5 rounded-[4px] border-2 shrink-0 flex items-center justify-center transition',
                      item.done
                        ? 'bg-neutral-800 border-neutral-800 dark:bg-neutral-200 dark:border-neutral-200'
                        : 'border-neutral-400 dark:border-neutral-500',
                    )}
                  >
                    {item.done && (
                      <Check size={9} className="text-white dark:text-neutral-900" strokeWidth={3.5} />
                    )}
                  </span>
                  <span
                    className={classNames(
                      'break-words',
                      item.done && 'line-through text-neutral-500 dark:text-neutral-400',
                    )}
                  >
                    {item.text || <span className="italic text-neutral-400">Empty</span>}
                  </span>
                </div>
              ))}
              {note.checklist.length === 0 && (
                <p className="text-[13px] text-neutral-500 dark:text-neutral-400 italic">No items</p>
              )}
            </div>
            {totalCount > 0 && (
              <div className="mt-2.5 flex items-center gap-2">
                <div className="flex-1 h-1 rounded-full bg-black/5 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-neutral-800 dark:bg-neutral-200 transition-all"
                    style={{ width: `${checklistProgress}%` }}
                  />
                </div>
                <span className="text-[10px] text-neutral-500 dark:text-neutral-400 tabular-nums">
                  {doneCount}/{totalCount}
                </span>
              </div>
            )}
          </>
        ) : (
          <p
            className={classNames(
              'text-[13px] whitespace-pre-wrap break-words text-neutral-700 dark:text-neutral-200 leading-relaxed',
              isList ? 'line-clamp-2' : 'line-clamp-6',
            )}
          >
            {note.content || <span className="italic text-neutral-400">Empty note</span>}
          </p>
        )}

        {(note.labels.length > 0 || note.reminderAt) && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {note.labels.map((l) => (
              <span
                key={l}
                className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-black/[0.06] dark:bg-white/10 text-neutral-700 dark:text-neutral-200"
              >
                <TagIcon size={9} /> {l}
              </span>
            ))}
            {note.reminderAt && (
              <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-amber-100/90 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
                <Bell size={9} /> {formatReminder(note.reminderAt)}
              </span>
            )}
          </div>
        )}

        <div className="mt-2.5 text-[10px] text-neutral-500 dark:text-neutral-400 flex items-center gap-1.5">
          <span>{formatRelative(note.updatedAt)}</span>
        </div>
      </div>

      <div
        onClick={(e) => e.stopPropagation()}
        className={classNames(
          'flex items-center gap-0.5 transition-all duration-150 shrink-0',
          isList
            ? 'opacity-0 group-hover:opacity-100 pr-3 self-center'
            : 'absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0',
        )}
      >
        <IconBtn
          title={note.pinned ? 'Unpin' : 'Pin'}
          onClick={() => togglePin(note.id)}
        >
          {note.pinned ? <PinOff size={14} /> : <Pin size={14} />}
        </IconBtn>

        <IconBtn
          ref={paletteBtnRef}
          title="Color"
          active={openPopover === 'palette'}
          onClick={() => {
            if (openPopover === 'palette') setOpenPopover(null);
            else openAt('palette', paletteBtnRef.current);
          }}
        >
          <Palette size={14} />
        </IconBtn>

        <IconBtn
          ref={labelsBtnRef}
          title="Labels"
          active={openPopover === 'labels'}
          onClick={() => {
            if (openPopover === 'labels') setOpenPopover(null);
            else openAt('labels', labelsBtnRef.current);
          }}
        >
          <TagIcon size={14} />
        </IconBtn>

        <IconBtn
          ref={menuBtnRef}
          title="More"
          active={openPopover === 'menu'}
          onClick={() => {
            if (openPopover === 'menu') setOpenPopover(null);
            else openAt('menu', menuBtnRef.current);
          }}
        >
          <MoreVertical size={14} />
        </IconBtn>
      </div>

      {openPopover &&
        createPortal(
          <motion.div
            ref={popoverRef}
            initial={{ opacity: 0, y: -4, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.12 }}
            className="fixed z-[60] bg-white dark:bg-neutral-900 border border-neutral-200/70 dark:border-neutral-800 shadow-elevated rounded-2xl overflow-hidden"
            style={popoverStyle}
            onClick={(e) => e.stopPropagation()}
          >
            {openPopover === 'palette' && (
              <div className="p-1.5 flex gap-1">
                {COLOR_PALETTE.map((c) => (
                  <button
                    key={c}
                    onClick={() => {
                      setColor(note.id, c);
                      setOpenPopover(null);
                    }}
                    className={classNames(
                      'w-6 h-6 rounded-full border border-neutral-300/60 dark:border-neutral-700 hover:scale-110 transition',
                      getColorMeta(c).bg.split(' ').find((x) => x.startsWith('bg-')) || 'bg-white',
                      note.color === c && 'ring-2 ring-brand-400 ring-offset-2 ring-offset-white dark:ring-offset-neutral-900',
                    )}
                    title={getColorMeta(c).label}
                  />
                ))}
              </div>
            )}

            {openPopover === 'labels' && (
              <div className="w-64 p-2">
                <div className="flex flex-wrap gap-1 mb-2 max-h-32 overflow-y-auto">
                  {note.labels.length === 0 && (
                    <p className="text-xs text-neutral-500 px-2 py-1">No labels yet</p>
                  )}
                  {note.labels.map((l) => (
                    <span
                      key={l}
                      className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-neutral-100 dark:bg-neutral-800"
                    >
                      {l}
                      <button
                        onClick={() => removeLabel(note.id, l)}
                        className="text-neutral-500 hover:text-rose-500 transition leading-none"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const v = newLabel.trim();
                    if (!v || note.labels.includes(v)) return;
                    addLabel(note.id, v);
                    setNewLabel('');
                  }}
                  className="flex gap-1"
                >
                  <input
                    value={newLabel}
                    onChange={(e) => setNewLabel(e.target.value)}
                    placeholder="Add label…"
                    autoFocus
                    className="flex-1 text-xs px-3 py-1.5 rounded-full bg-neutral-100 dark:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-brand-400/40"
                    onClick={(e) => e.stopPropagation()}
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-900"
                  >
                    <Plus size={12} />
                  </button>
                </form>
              </div>
            )}

            {openPopover === 'menu' && (
              <div className="w-52 py-1">
                <MenuItem
                  icon={note.pinned ? PinOff : Pin}
                  label={note.pinned ? 'Unpin' : 'Pin to top'}
                  onClick={() => { togglePin(note.id); setOpenPopover(null); }}
                />
                <MenuItem
                  icon={note.archived ? ArchiveRestore : Archive}
                  label={note.archived ? 'Unarchive' : 'Archive'}
                  onClick={() => { toggleArchive(note.id); setOpenPopover(null); }}
                />
                <MenuItem
                  icon={Copy}
                  label="Duplicate"
                  onClick={() => { duplicate(note.id); setOpenPopover(null); }}
                />
                <MenuItem
                  icon={note.reminderAt ? BellOff : Bell}
                  label={note.reminderAt ? 'Remove reminder' : 'Add reminder'}
                  onClick={() => {
                    patch(note.id, { reminderAt: note.reminderAt ? null : Date.now() + 60 * 60 * 1000 });
                    setOpenPopover(null);
                  }}
                />
                {note.labels.length > 0 && (
                  <>
                    <Divider />
                    <div className="px-3 py-1 text-[10px] uppercase tracking-wider text-neutral-400 font-semibold">
                      Remove label
                    </div>
                    {note.labels.map((l) => (
                      <button
                        key={l}
                        onClick={() => { removeLabel(note.id, l); setOpenPopover(null); }}
                        className="w-full text-left px-3 py-1.5 text-sm hover:bg-neutral-50 dark:hover:bg-neutral-800 flex items-center gap-2"
                      >
                        <TagIcon size={12} /> {l}
                      </button>
                    ))}
                  </>
                )}
                <Divider />
                <MenuItem
                  icon={Trash2}
                  label="Delete"
                  danger
                  onClick={() => { trash(note.id); setOpenPopover(null); }}
                />
              </div>
            )}
          </motion.div>,
          document.body,
        )}
    </motion.div>
  );
}

interface IconBtnProps {
  children: React.ReactNode;
  onClick: (e: React.MouseEvent) => void;
  title: string;
  active?: boolean;
}

const IconBtn = forwardRef<HTMLButtonElement, IconBtnProps>(
  function IconBtn({ children, onClick, title, active }, ref) {
    return (
      <button
        ref={ref}
        onClick={(e) => { e.stopPropagation(); onClick(e); }}
        title={title}
        className={classNames(
          'p-1.5 rounded-full transition active:scale-95',
          active
            ? 'bg-black/10 dark:bg-white/15 text-neutral-900 dark:text-neutral-50'
            : 'text-neutral-600 dark:text-neutral-300 hover:bg-black/[0.06] dark:hover:bg-white/10',
        )}
      >
        {children}
      </button>
    );
  },
);

function MenuItem({ icon: Icon, label, onClick, danger }: any) {
  return (
    <button
      onClick={onClick}
      className={classNames(
        'w-full text-left px-3 py-1.5 text-sm hover:bg-neutral-50 dark:hover:bg-neutral-800 flex items-center gap-2.5 transition',
        danger ? 'text-rose-600 dark:text-rose-400' : 'text-neutral-700 dark:text-neutral-200',
      )}
    >
      <Icon size={14} /> {label}
    </button>
  );
}

function Divider() {
  return <div className="my-1 border-t border-neutral-100 dark:border-neutral-800" />;
}
