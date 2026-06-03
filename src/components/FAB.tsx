import { motion, AnimatePresence } from 'framer-motion';
import { Plus, AlignLeft, ListChecks, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface FABProps {
  onCreate: (type: 'text' | 'checklist') => void;
}

export function FAB({ onCreate }: FABProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setOpen(false)}
          className="fixed inset-0 bg-black/10 backdrop-blur-[1px] z-30"
        />
      )}

      <div className="fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-40 flex flex-col items-end gap-3">
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="flex flex-col items-end gap-2 mb-1"
            >
              <button
                onClick={() => { onCreate('text'); setOpen(false); }}
                className="group flex items-center gap-2 pl-3 pr-4 py-2 rounded-full bg-white dark:bg-neutral-900 border border-neutral-200/70 dark:border-neutral-800 shadow-card hover:shadow-elevated transition"
              >
                <span className="w-7 h-7 rounded-full bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-300 flex items-center justify-center">
                  <AlignLeft size={14} />
                </span>
                <span className="text-sm font-medium pr-1">Text note</span>
              </button>
              <button
                onClick={() => { onCreate('checklist'); setOpen(false); }}
                className="group flex items-center gap-2 pl-3 pr-4 py-2 rounded-full bg-white dark:bg-neutral-900 border border-neutral-200/70 dark:border-neutral-800 shadow-card hover:shadow-elevated transition"
              >
                <span className="w-7 h-7 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-300 flex items-center justify-center">
                  <ListChecks size={14} />
                </span>
                <span className="text-sm font-medium pr-1">Checklist</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setOpen((o) => !o)}
          className="w-14 h-14 rounded-2xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 shadow-elevated flex items-center justify-center hover:shadow-card transition-shadow"
          aria-label="Create note"
        >
          <motion.div animate={{ rotate: open ? 45 : 0 }} transition={{ duration: 0.2 }}>
            {open ? <X size={22} strokeWidth={2.2} /> : <Plus size={22} strokeWidth={2.2} />}
          </motion.div>
        </motion.button>
      </div>
    </>
  );
}
