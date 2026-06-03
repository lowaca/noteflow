import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User } from 'firebase/auth';
import { observeAuth } from '@/firebase/auth';
import { isConfigured } from '@/firebase/config';

interface AuthCtx {
  user: User | null;
  loading: boolean;
  configured: boolean;
  demoMode: boolean;
}

const AuthContext = createContext<AuthCtx | undefined>(undefined);

const DEMO_USER = {
  uid: 'demo-user',
  email: 'demo@noteflow.app',
  displayName: 'Demo User',
  photoURL: null,
  emailVerified: true,
  isAnonymous: false,
  phoneNumber: null,
  providerId: 'firebase',
  metadata: {},
  providerData: [],
  refreshToken: '',
  tenantId: null,
  delete: async () => {},
  getIdToken: async () => 'demo-token',
  getIdTokenResult: async () => ({} as any),
  reload: async () => {},
  toJSON: () => ({}),
} as unknown as User;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isConfigured) {
      const stored = localStorage.getItem('noteflow-demo-user');
      setUser(stored ? (JSON.parse(stored) as User) : null);
      setLoading(false);
      return;
    }
    const unsub = observeAuth((u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const value: AuthCtx = {
    user,
    loading,
    configured: isConfigured,
    demoMode: !isConfigured,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export function signInDemo() {
  localStorage.setItem('noteflow-demo-user', JSON.stringify(DEMO_USER));
  return DEMO_USER;
}

export function signOutDemo() {
  localStorage.removeItem('noteflow-demo-user');
}
