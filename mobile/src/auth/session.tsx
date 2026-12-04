import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { ApiError, authStorage, clearToken, getCurrentUser, signIn, type AuthUser } from '@/lib/api';

type SessionValue = {
  user: AuthUser | null;
  loading: boolean;
  error: string;
  signInWithPassword: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    void authStorage.getToken()
      .then(async (token) => {
        if (!token) return;
        const current = await getCurrentUser();
        if (!current.roles.includes('BORROWER')) {
          await clearToken();
          throw new ApiError('Requester Portal para lamang ito ng BORROWER account.', 403);
        }
        if (active) setUser(current);
      })
      .catch(async (reason: unknown) => {
        if (reason instanceof ApiError && reason.status === 401) await clearToken();
        if (active && reason instanceof ApiError && reason.status !== 401) {
          setError(reason.message);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const signInWithPassword = useCallback(async (email: string, password: string) => {
    setError('');
    const result = await signIn(email.trim(), password);
    if ('requiresEmailVerification' in result) {
      throw new ApiError(
        result.message || 'Kailangan munang i-verify ang email. Gamitin ang web portal para kumpletuhin ang email verification.',
      );
    }
    if (!result.user.roles.includes('BORROWER')) {
      throw new ApiError('Requester Portal para lamang ito ng BORROWER account.', 403);
    }
    await authStorage.saveToken(result.token);
    setUser(result.user);
  }, []);

  const signOut = useCallback(async () => {
    await clearToken();
    setUser(null);
    setError('');
  }, []);

  const value = useMemo(
    () => ({ user, loading, error, signInWithPassword, signOut }),
    [user, loading, error, signInWithPassword, signOut],
  );
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) throw new Error('useSession must be used within SessionProvider.');
  return context;
}
