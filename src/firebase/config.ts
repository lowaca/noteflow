import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getFirebaseStatus } from '@/utils/firebaseStatus';

const status = getFirebaseStatus();

const firebaseConfig = {
  apiKey: status.values.apiKey,
  authDomain: status.values.authDomain,
  projectId: status.values.projectId,
  storageBucket: status.values.storageBucket,
  messagingSenderId: status.values.messagingSenderId,
  appId: status.values.appId,
};

if (typeof window !== 'undefined') {
  if (status.configured) {
    console.info(
      '%c[NoteFlow]%c Firebase configured ✓ Project: ' + status.values.projectId,
      'background:#e85d20;color:#fff;padding:2px 6px;border-radius:3px;font-weight:600',
      'color:inherit',
    );
  } else {
    console.warn(
      '%c[NoteFlow]%c Demo mode — ' + (status.reason || 'Firebase not configured'),
      'background:#f59e0b;color:#fff;padding:2px 6px;border-radius:3px;font-weight:600',
      'color:inherit',
    );
    console.info(
      '[NoteFlow] To enable real sync: copy .env.example → .env.local, fill in your Firebase web app credentials, then restart the dev server.',
    );
  }
}

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

if (status.configured) {
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  } catch (err) {
    console.error('[NoteFlow] Firebase init failed:', err);
  }
}

export const googleProvider = new GoogleAuthProvider();
export const isConfigured = status.configured;

export { app, auth, db };
