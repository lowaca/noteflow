import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { StickyNote, Mail, ArrowRight, Loader2, Check } from 'lucide-react';
import { resetPassword } from '@/firebase/auth';
import { useAuth } from '@/contexts/AuthContext';
import { Field } from './Login';

export function Forgot() {
  const { configured } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await resetPassword(email);
      setDone(true);
    } catch (err: any) {
      setError(friendlyError(err?.code) || err?.message || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50 dark:bg-neutral-950 p-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm"
      >
        <div className="flex items-center gap-2 mb-8 justify-center">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white shadow-soft">
            <StickyNote size={18} />
          </div>
          <span className="text-lg font-semibold">NoteFlow</span>
        </div>

        <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-50 text-center">Reset your password</h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 text-center mt-1 mb-6">
          We'll email you a link to choose a new one.
        </p>

        {!configured && (
          <div className="mb-4 p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-200 text-xs">
            Firebase isn't configured. Add credentials to enable password reset.
          </div>
        )}

        {done ? (
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-800 dark:text-emerald-200 text-sm flex items-center gap-2">
            <Check size={16} /> Check your inbox at {email}.
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-3">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-200 text-sm">
                {error}
              </div>
            )}
            <Field icon={Mail} type="email" placeholder="Email" value={email} onChange={setEmail} autoComplete="email" required />
            <button
              type="submit"
              disabled={loading || !configured}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-medium hover:opacity-90 transition disabled:opacity-50"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <>Send reset link <ArrowRight size={16} /></>}
            </button>
          </form>
        )}

        <p className="text-sm text-center text-neutral-500 mt-6">
          Remembered it?{' '}
          <Link to="/login" className="text-neutral-900 dark:text-neutral-50 font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}

function friendlyError(code?: string) {
  switch (code) {
    case 'auth/invalid-email':
      return 'That email looks invalid.';
    case 'auth/user-not-found':
      return 'No account found for that email.';
    default:
      return null;
  }
}
