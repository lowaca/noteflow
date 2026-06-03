import { useState } from 'react';
import { ChevronDown, ChevronUp, AlertTriangle, RefreshCw } from 'lucide-react';
import { getFirebaseStatus, maskKey } from '@/utils/firebaseStatus';

export function FirebaseSetupCheck() {
  const [open, setOpen] = useState(false);
  const status = getFirebaseStatus();

  return (
    <div className="mb-4 p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 text-amber-900 dark:text-amber-200 text-xs">
      <div className="flex items-start gap-2">
        <AlertTriangle size={14} className="mt-0.5 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="font-semibold">Demo mode — Firebase not configured.</p>
          <p className="mt-1 text-amber-800/90 dark:text-amber-300/90">
            Add your credentials to <code className="bg-amber-100 dark:bg-amber-900/40 px-1 rounded">.env.local</code>,
            then <strong>restart the dev server</strong> (<kbd className="px-1 bg-amber-100 dark:bg-amber-900/40 rounded">Ctrl+C</kbd> in the terminal, then <kbd className="px-1 bg-amber-100 dark:bg-amber-900/40 rounded">npm run dev</kbd>). Vite only reads .env files at startup.
          </p>

          <button
            onClick={() => setOpen((o) => !o)}
            className="mt-2 inline-flex items-center gap-1 text-amber-900 dark:text-amber-200 font-medium hover:underline"
          >
            {open ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            {open ? 'Hide' : 'Show'} detected values
          </button>

          {open && (
            <div className="mt-2 space-y-1 font-mono text-[11px]">
              {Object.entries(status.values).map(([k, v]) => (
                <div key={k} className="flex items-center gap-2">
                  <span className="w-32 text-amber-800/70 dark:text-amber-300/70">{k}</span>
                  <span className={v ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-300'}>
                    {v ? maskKey(String(v)) : '✗ empty'}
                  </span>
                </div>
              ))}
              {status.reason && (
                <p className="mt-2 text-rose-600 dark:text-rose-300 font-sans">{status.reason}</p>
              )}
              <button
                onClick={() => window.location.reload()}
                className="mt-2 inline-flex items-center gap-1 px-2 py-1 rounded bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-200 font-sans font-medium hover:bg-amber-200 dark:hover:bg-amber-900/60"
              >
                <RefreshCw size={11} /> Reload page
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
