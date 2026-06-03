import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="flex flex-col items-center justify-center text-center py-20 px-6"
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.05, type: 'spring', stiffness: 200, damping: 18 }}
        className="relative w-24 h-24 mb-5"
      >
        <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-brand-100 to-sky-100 dark:from-brand-900/30 dark:to-sky-900/30 rotate-6" />
        <div className="absolute inset-0 rounded-3xl bg-gradient-to-tr from-rose-100 to-amber-100 dark:from-rose-900/30 dark:to-amber-900/30 -rotate-3" />
        <div className="absolute inset-0 rounded-3xl bg-white dark:bg-neutral-900 flex items-center justify-center text-neutral-700 dark:text-neutral-200 shadow-card">
          {icon}
        </div>
      </motion.div>
      <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-50 text-balance max-w-md">
        {title}
      </h3>
      <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1.5 max-w-sm text-balance leading-relaxed">
        {description}
      </p>
      {action && <div className="mt-6">{action}</div>}
    </motion.div>
  );
}
