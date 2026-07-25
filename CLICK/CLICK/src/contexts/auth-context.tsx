import { Session, User } from '@supabase/supabase-js';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { mapSupabaseError } from '@/lib/api/errors';
import { ensureProfile } from '@/lib/api/profile';
import { getSupabaseUrl, isSupabaseConfigured } from '@/lib/config';
import { getSupabase } from '@/lib/supabase';
import type { Profile } from '@/lib/types';

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  profileError: string | null;
  isLoading: boolean;
  isConfigured: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, username: string) => Promise<{ hasSession: boolean }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function mapAuthError(error: unknown): Error {
  if (!(error instanceof Error)) return new Error(String(error));

  const msg = error.message;

  if (msg === 'Failed to fetch' || msg.includes('Network request failed')) {
    return new Error(
      `Cannot reach Supabase at ${getSupabaseUrl()}. Check your internet connection, restart Expo with "npx expo start -c", and confirm the project is active in the Supabase dashboard.`
    );
  }

  if (msg.includes('429') || msg.toLowerCase().includes('rate limit')) {
    return new Error('Too many attempts. Please wait a moment and try again.');
  }

  if (msg.includes('Email not confirmed') || msg.includes('email_not_confirmed')) {
    return new Error('Please confirm your email address first. Check your inbox (and spam folder) for the confirmation link.');
  }

  if (msg.includes('Invalid login credentials')) {
    return new Error('Invalid password or email.');
  }

  if (msg.includes('User already registered')) {
    return new Error('This email address is already registered. Try logging in instead.');
  }

  if (msg.includes('is suspended') || msg.includes('project has been paused')) {
    return new Error('This project is paused. Visit the Supabase dashboard to reactivate it.');
  }

  return error;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isConfigured = isSupabaseConfigured();
  const profileLoadGeneration = useRef(0);

  const loadProfile = useCallback(async (user: User) => {
    const generation = ++profileLoadGeneration.current;

    try {
      const data = await ensureProfile(user);
      if (generation !== profileLoadGeneration.current) return;

      setProfile(data);
      setProfileError(null);
    } catch (err) {
      if (generation !== profileLoadGeneration.current) return;

      setProfile(null);
      setProfileError(
        err instanceof Error
          ? err.message
          : mapSupabaseError(err, 'Failed to load profile').message
      );
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    const user = session?.user;
    if (user) await loadProfile(user);
  }, [loadProfile, session]);

  useEffect(() => {
    if (!isConfigured) {
      setIsLoading(false);
      return;
    }

    const supabase = getSupabase();

    const bootstrap = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        const activeSession = data.session;

        if (activeSession) {
          const { data: userData, error: userError } = await supabase.auth.getUser();

          if (userError || !userData.user) {
            profileLoadGeneration.current++;
            await supabase.auth.signOut();
            setSession(null);
            setProfile(null);
            return;
          }

          setSession(activeSession);
          await loadProfile(activeSession.user);
        }
      } catch (err) {
        profileLoadGeneration.current++;
        setSession(null);
        setProfile(null);
        setProfileError(
          err instanceof Error
            ? err.message
            : mapSupabaseError(err, 'Could not restore session').message
        );
      } finally {
        setIsLoading(false);
      }
    };

    void bootstrap();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);

      if (nextSession?.user) {
        void loadProfile(nextSession.user);
      } else {
        profileLoadGeneration.current++;
        setProfile(null);
        setProfileError(null);
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [isConfigured, loadProfile]);

  const signIn = useCallback(async (email: string, password: string) => {
    const { data, error } = await getSupabase().auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw mapAuthError(error);

    if (!data.session) {
      throw new Error(
        'No session returned – the account may need email confirmation. ' +
        'Check your inbox (and spam) or visit the Supabase Auth → Users panel to confirm it manually.'
      );
    }

    setSession(data.session);
  }, []);

  const signUp = useCallback(
    async (email: string, password: string, username: string) => {
      const { data, error } = await getSupabase().auth.signUp({
        email,
        password,
        options: {
          data: { username: username.trim() },
        },
      });

      if (error) throw mapAuthError(error);

      if (data.session) {
        setSession(data.session);
      }

      return { hasSession: Boolean(data.session) };
    },
    []
  );

  const signOut = useCallback(async () => {
    profileLoadGeneration.current++;

    try {
      await getSupabase().auth.signOut();
    } catch {
      // Clear locally even if server call fails
    }

    setSession(null);
    setProfile(null);
    setProfileError(null);
  }, []);

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      profile,
      profileError,
      isLoading,
      isConfigured,
      signIn,
      signUp,
      signOut,
      refreshProfile,
    }),
    [
      session,
      profile,
      profileError,
      isLoading,
      isConfigured,
      signIn,
      signUp,
      signOut,
      refreshProfile,
    ]
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
}
