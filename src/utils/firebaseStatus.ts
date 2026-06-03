export interface FirebaseConfigStatus {
  configured: boolean;
  reason?: string;
  values: {
    apiKey: string;
    authDomain: string;
    projectId: string;
    storageBucket: string;
    messagingSenderId: string;
    appId: string;
  };
}

const KEYS: Array<keyof FirebaseConfigStatus['values']> = [
  'apiKey',
  'authDomain',
  'projectId',
  'storageBucket',
  'messagingSenderId',
  'appId',
];

const KNOWN_PLACEHOLDERS = new Set([
  '',
  'demo-key',
  'demo-noteflow',
  'demo-noteflow.firebaseapp.com',
  'demo-noteflow.appspot.com',
  'your-api-key',
  'your-app',
  'your-app.firebaseapp.com',
  'your-app.appspot.com',
  'xxxxx',
  'changeme',
]);

export function getFirebaseStatus(): FirebaseConfigStatus {
  const values: any = {};
  const missing: string[] = [];
  const placeholders: string[] = [];
  for (const k of KEYS) {
    const envName = `VITE_FIREBASE_${k.replace(/[A-Z]/g, (m) => '_' + m).toUpperCase()}`;
    const v = ((import.meta.env as any)[envName] as string) || '';
    values[k] = v;
    if (!v) missing.push(k);
    else if (KNOWN_PLACEHOLDERS.has(v) || KNOWN_PLACEHOLDERS.has(v.toLowerCase())) placeholders.push(k);
  }
  const configured = missing.length === 0 && placeholders.length === 0;
  let reason: string | undefined;
  if (missing.length) reason = `Missing env vars: ${missing.map((m) => 'VITE_FIREBASE_' + m.replace(/[A-Z]/g, (c) => '_' + c).toUpperCase()).join(', ')}`;
  else if (placeholders.length) reason = `Placeholder values detected in: ${placeholders.join(', ')}. Replace with real Firebase credentials.`;
  return { configured, reason, values };
}

export function maskKey(v: string): string {
  if (!v) return '(empty)';
  if (v.length <= 10) return v;
  return v.slice(0, 6) + '…' + v.slice(-4);
}
