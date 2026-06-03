import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { StickyNote } from 'lucide-react';

export function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50 dark:bg-neutral-950 p-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white shadow-soft mx-auto mb-5">
          <StickyNote size={28} />
        </div>
        <h1 className="text-3xl font-semibold text-neutral-900 dark:text-neutral-50">Lost in the notes</h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-2 mb-6">The page you’re looking for doesn’t exist.</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-sm font-medium"
        >
          Back home
        </Link>
      </motion.div>
    </div>
  );
}
