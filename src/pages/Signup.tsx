import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { StickyNote, Mail, Lock, User as UserIcon, ArrowRight, Loader2 } from 'lucide-react';
import { signUp } from '@/firebase/auth';
import { useAuth, signInDemo } from '@/contexts/AuthContext';
import { Field } from './Login';

export function Signup() {
  const nav = useNavigate();
  const { configured, user } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (user) {
    nav('/');
    return null;
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      await signUp(email, password, name || undefined);
      nav('/');
    } catch (err: any) {
      setError(friendlyError(err?.code) || err?.message || 'Failed to sign up');
    } finally {
      setLoading(false);
    }
  };

  const onDemo = () => {
    signInDemo();
    window.location.assign('/');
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

        <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-50 text-center">Create your account</h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 text-center mt-1 mb-6">It's free, forever</p>

        {!configured && (
          <div className="mb-4 p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-200 text-xs">
            <strong>Demo mode:</strong> Firebase isn't configured. Continue with demo to explore.
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-200 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-3">
          <Field icon={UserIcon} type="text" placeholder="Name (optional)" value={name} onChange={setName} autoComplete="name" />
          <Field icon={Mail} type="email" placeholder="Email" value={email} onChange={setEmail} autoComplete="email" required />
          <Field icon={Lock} type="password" placeholder="Password (min 6)" value={password} onChange={setPassword} autoComplete="new-password" required />
          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-medium hover:opacity-90 transition disabled:opacity-50"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <>Create account <ArrowRight size={16} /></>}
          </button>
        </form>

        {!configured && (
          <button
            onClick={onDemo}
            className="w-full mt-2 inline-flex items-center justify-center gap-2 py-2.5 rounded-full border border-dashed border-neutral-300 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 font-medium hover:bg-neutral-100 dark:hover:bg-neutral-800 transition"
          >
            Try the demo instead
          </button>
        )}

        <p className="text-sm text-center text-neutral-500 mt-6">
          Already have an account?{' '}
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
    case 'auth/email-already-in-use':
      return 'That email is already registered.';
    case 'auth/invalid-email':
      return 'That email looks invalid.';
    case 'auth/weak-password':
      return 'Password is too weak.';
    default:
      return null;
  }
}
