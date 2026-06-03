import { AnimatePresence, motion } from 'framer-motion';
import { useEffect } from 'react';
import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';

export type SnackbarKind = 'success' | 'info' | 'error';

export interface SnackbarAction {
  label: string;
  onClick: () => void;
}

export interface SnackbarItem {
  id: string;
  message: string;
  kind?: SnackbarKind;
  action?: SnackbarAction;
  duration?: number;
}

interface SnackbarProps {
  items: SnackbarItem[];
  onDismiss: (id: string) => void;
}

const iconMap = {
  success: CheckCircle2,
  info: Info,
  error: AlertCircle,
};

const colorMap = {
  success: 'text-emerald-600 dark:text-emerald-400',
  info: 'text-sky-600 dark:text-sky-400',
  error: 'text-rose-600 dark:text-rose-400',
};

export function Snackbar({ items, onDismiss }: SnackbarProps) {
  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    items.forEach((it) => {
      const dur = it.duration ?? (it.action ? 10000 : 4000);
      timers.push(setTimeout(() => onDismiss(it.id), dur));
    });
    return () => timers.forEach(clearTimeout);
  }, [items, onDismiss]);

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] flex flex-col gap-2 items-center pointer-events-none">
      <AnimatePresence>
        {items.map((it) => {
          const Icon = iconMap[it.kind ?? 'info'];
          return (
            <motion.div
              key={it.id}
              initial={{ opacity: 0, y: 16, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              transition={{ duration: 0.18 }}
              className="pointer-events-auto bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 shadow-elevated rounded-full pl-4 pr-2 py-2 flex items-center gap-3 max-w-[92vw]"
            >
              <Icon size={18} className={colorMap[it.kind ?? 'info']} />
              <span className="text-sm font-medium">{it.message}</span>
              {it.action && (
                <button
                  onClick={() => {
                    it.action!.onClick();
                    onDismiss(it.id);
                  }}
                  className="text-sm font-semibold px-3 py-1 rounded-full bg-white/15 dark:bg-neutral-900/15 hover:bg-white/25 dark:hover:bg-neutral-900/25 transition"
                >
                  {it.action.label}
                </button>
              )}
              <button
                onClick={() => onDismiss(it.id)}
                className="p-1 rounded-full hover:bg-white/15 dark:hover:bg-neutral-900/15"
                aria-label="Dismiss"
              >
                <X size={14} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
