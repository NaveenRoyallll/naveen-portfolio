import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { isDevPreviewAllowed, isSupabaseConfigured, supabase } from '../lib/supabase';

interface AuthState {
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLocalPreview: boolean;
  userId: string | null;
  userEmail: string | null;
  authorizationError: string | null;
  loading: boolean;
  signInWithSupabase: (email: string, password: string) => Promise<{ error: string | null }>;
  enterLocalPreview: () => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);
const LOCAL_PREVIEW_KEY = 'naveen_portfolio_local_admin_preview';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLocalPreview, setIsLocalPreview] = useState(false);
  const [authorizationError, setAuthorizationError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const checkSupabaseAdmin = useCallback(async (expectedUserId: string) => {
    if (!supabase) return { isAdmin: false, user: null, error: 'Supabase is not configured.' };
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError) return { isAdmin: false, user: null, error: userError.message };
    if (!userData.user || userData.user.id !== expectedUserId) {
      return { isAdmin: false, user: null, error: 'The authenticated session changed. Please sign in again.' };
    }

    const { data, error } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', userData.user.id)
      .maybeSingle();

    if (error) return { isAdmin: false, user: userData.user, error: error.message };
    return { isAdmin: Boolean(data), user: userData.user, error: null };
  }, []);

  useEffect(() => {
    let active = true;
    let authEventReceived = false;
    let checkVersion = 0;

    if (isSupabaseConfigured && supabase) {
      const applySession = (session: Session | null) => {
        const version = ++checkVersion;
        setIsLocalPreview(false);
        if (!session?.user) {
          setIsAdmin(false);
          setUserId(null);
          setUserEmail(null);
          setAuthorizationError(null);
          setLoading(false);
          return;
        }

        const expectedUserId = session.user.id;
        setIsAdmin(false);
        setUserId(null);
        setUserEmail(session.user.email ?? null);
        setAuthorizationError(null);
        setLoading(true);

        window.setTimeout(() => {
          void checkSupabaseAdmin(expectedUserId).then((result) => {
            if (!active || version !== checkVersion) return;
            setIsAdmin(result.isAdmin);
            setUserId(result.isAdmin ? result.user?.id ?? null : null);
            setUserEmail(result.user?.email ?? session.user.email ?? null);
            setAuthorizationError(
              result.error || (!result.isAdmin ? 'This account is not registered as a portfolio administrator.' : null)
            );
            setLoading(false);
          }).catch((err: unknown) => {
            if (!active || version !== checkVersion) return;
            setIsAdmin(false);
            setUserId(null);
            setAuthorizationError(err instanceof Error ? err.message : 'Unable to verify administrator access.');
            setLoading(false);
          });
        }, 0);
      };

      window.localStorage.removeItem(LOCAL_PREVIEW_KEY);
      const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
        authEventReceived = true;
        applySession(session);
      });
      void supabase.auth.getSession().then(({ data, error }) => {
        if (!active || authEventReceived) return;
        if (error) {
          setAuthorizationError(error.message);
          setLoading(false);
          return;
        }
        applySession(data.session);
      }).catch((err: unknown) => {
        if (!active || authEventReceived) return;
        setAuthorizationError(err instanceof Error ? err.message : 'Unable to read the Supabase session.');
        setLoading(false);
      });

      return () => {
        active = false;
        checkVersion += 1;
        listener.subscription.unsubscribe();
      };
    }

    if (isDevPreviewAllowed) {
      const saved = window.localStorage.getItem(LOCAL_PREVIEW_KEY);
      if (saved === 'enabled') {
        setIsLocalPreview(true);
        setIsAdmin(false);
        setUserId(null);
        setUserEmail('local-preview@dev');
      }
      setLoading(false);
    } else {
      // Production build without Supabase env vars: strictly deny local preview access.
      window.localStorage.removeItem(LOCAL_PREVIEW_KEY);
      setIsLocalPreview(false);
      setIsAdmin(false);
      setUserId(null);
      setUserEmail(null);
      setAuthorizationError(null);
      setLoading(false);
    }

    return () => {
      active = false;
    };
  }, [checkSupabaseAdmin]);

  const signInWithSupabase = useCallback(
    async (email: string, password: string): Promise<{ error: string | null }> => {
      if (!isSupabaseConfigured || !supabase) {
        return { error: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your environment.' };
      }
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { error: error.message };
      if (!data.user) return { error: 'Authentication failed. No user returned.' };

      const result = await checkSupabaseAdmin(data.user.id);
      if (result.error || !result.isAdmin) {
        await supabase.auth.signOut();
        return {
          error: result.error
            ? `Unable to verify administrator access: ${result.error}`
            : 'Signed in, but this account is not registered in public.admin_users. Add its auth user UUID in Supabase SQL Editor.',
        };
      }
      return { error: null };
    },
    [checkSupabaseAdmin]
  );

  const enterLocalPreview = useCallback(() => {
    if (!isDevPreviewAllowed) return;
    window.localStorage.setItem(LOCAL_PREVIEW_KEY, 'enabled');
    setIsLocalPreview(true);
    setIsAdmin(false);
    setUserId(null);
    setUserEmail('local-preview@dev');
    setAuthorizationError(null);
  }, []);

  const signOut = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    window.localStorage.removeItem(LOCAL_PREVIEW_KEY);
    setIsLocalPreview(false);
    setIsAdmin(false);
    setUserId(null);
    setUserEmail(null);
    setAuthorizationError(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: isAdmin || isLocalPreview,
        isAdmin,
        isLocalPreview,
        userId,
        userEmail,
        authorizationError,
        loading,
        signInWithSupabase,
        enterLocalPreview,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
