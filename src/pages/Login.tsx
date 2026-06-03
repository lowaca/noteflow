import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { StickyNote, Mail, Lock, Eye, EyeOff, ArrowRight, Sparkles, Loader2 } from 'lucide-react';
import { signIn, signInWithGoogle } from '@/firebase/auth';
import { signInDemo, useAuth } from '@/contexts/AuthContext';
import { FirebaseSetupCheck } from '@/components/FirebaseSetupCheck';

export function Login() {
  const nav = useNavigate();
  const { configured, user } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (user) {
    nav('/');
    return null;
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await signIn(email, password);
      nav('/');
    } catch (err: any) {
      setError(friendlyError(err?.code) || err?.message || 'Failed to sign in');
    } finally {
      setLoading(false);
    }
  };

  const onGoogle = async () => {
    setError(null);
    setLoading(true);
    try {
      await signInWithGoogle();
      nav('/');
    } catch (err: any) {
      setError(friendlyError(err?.code) || err?.message || 'Google sign-in failed');
    } finally {
      setLoading(false);
    }
  };

  const onDemo = () => {
    signInDemo();
    window.location.assign('/');
  };

  return (
    <div className="min-h-screen flex items-stretch bg-neutral-50 dark:bg-neutral-950">
      <div className="hidden lg:flex flex-1 relative overflow-hidden bg-gradient-to-br from-brand-100 via-rose-50 to-sky-100 dark:from-brand-900/40 dark:via-rose-900/20 dark:to-sky-900/30">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="relative z-10 m-auto max-w-md p-12 text-center"
        >
          <div className="w-16 h-16 rounded-2xl bg-white dark:bg-neutral-900 shadow-elevated flex items-center justify-center mx-auto mb-6">
            <StickyNote size={28} className="text-brand-500" />
          </div>
          <h2 className="text-3xl font-semibold text-neutral-900 dark:text-neutral-50 mb-3">
            A calm place for your thoughts
          </h2>
          <p className="text-neutral-600 dark:text-neutral-300 leading-relaxed">
            NoteFlow gives you a soft, focused space to capture ideas, lists, and reminders — synced across all your devices.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-2">
            {['Pin what matters', 'Color your mood', 'Search instantly', 'Sync in real time'].map((t) => (
              <span
                key={t}
                className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-white/70 dark:bg-neutral-900/50 text-neutral-700 dark:text-neutral-200 backdrop-blur-sm"
              >
                <Sparkles size={11} className="text-brand-500" /> {t}
              </span>
            ))}
          </div>
        </motion.div>
        <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-brand-300/30 dark:bg-brand-700/20 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-sky-300/30 dark:bg-sky-700/20 blur-3xl" />
      </div>

      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm"
        >
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white shadow-soft">
              <StickyNote size={18} />
            </div>
            <span className="text-lg font-semibold">NoteFlow</span>
          </div>

          <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-50">Welcome back</h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1 mb-6">Sign in to continue to your notes</p>

          {!configured && <FirebaseSetupCheck />}

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-200 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-3">
            <Field icon={Mail} type="email" placeholder="Email" value={email} onChange={setEmail} autoComplete="email" required />
            <Field
              icon={Lock}
              type={showPw ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={setPassword}
              autoComplete="current-password"
              required
              trailing={
                <button type="button" onClick={() => setShowPw((s) => !s)} className="text-neutral-400 hover:text-neutral-600">
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              }
            />
            <div className="flex items-center justify-between text-xs">
              <Link to="/forgot" className="text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200">
                Forgot password?
              </Link>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-medium hover:opacity-90 transition disabled:opacity-50"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <>Sign in <ArrowRight size={16} /></>}
            </button>
          </form>

          <div className="my-4 flex items-center gap-3 text-xs text-neutral-400">
            <span className="flex-1 h-px bg-neutral-200 dark:bg-neutral-800" />
            or
            <span className="flex-1 h-px bg-neutral-200 dark:bg-neutral-800" />
          </div>

          <button
            onClick={onGoogle}
            disabled={loading || !configured}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-full border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-100 font-medium hover:bg-neutral-50 dark:hover:bg-neutral-800 transition disabled:opacity-50"
          >
            <GoogleIcon /> Continue with Google
          </button>

          {!configured && (
            <button
              onClick={onDemo}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 py-2.5 rounded-full border border-dashed border-neutral-300 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 font-medium hover:bg-neutral-100 dark:hover:bg-neutral-800 transition"
            >
              Try the demo
            </button>
          )}

          <p className="text-sm text-center text-neutral-500 mt-6">
            New to NoteFlow?{' '}
            <Link to="/signup" className="text-neutral-900 dark:text-neutral-50 font-medium hover:underline">
              Create account
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}

interface FieldProps {
  icon: any;
  type: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete?: string;
  required?: boolean;
  trailing?: React.ReactNode;
}

export function Field({ icon: Icon, type, placeholder, value, onChange, autoComplete, required, trailing }: FieldProps) {
  return (
    <div className="relative">
      <Icon size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        className="w-full pl-10 pr-10 py-2.5 rounded-full bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400/40 focus:border-transparent"
      />
      {trailing && <div className="absolute right-3 top-1/2 -translate-y-1/2">{trailing}</div>}
    </div>
  );
}

export function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.43.34-2.1V7.07H2.18A11 11 0 0 0 1 12c0 1.78.43 3.47 1.18 4.97l3.66-2.87z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"
        fill="#EA4335"
      />
    </svg>
  );
}

function friendlyError(code?: string) {
  switch (code) {
    case 'auth/invalid-email':
      return 'That email looks invalid.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Wrong email or password.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Try again later.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in popup was closed.';
    default:
      return null;
  }
}
