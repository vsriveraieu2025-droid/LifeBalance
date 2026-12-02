import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured, SUPABASE_URL } from '../lib/supabase';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isConfigured: boolean;
  supabaseUrl: string;
  signInWithMagicLink: (email: string) => Promise<{ error: Error | null }>;
  signUpWithEmail: (email: string, password?: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  updateConfig: (url: string, anonKey: string) => void;
  clearConfig: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  loading: true,
  isConfigured: false,
  supabaseUrl: '',
  signInWithMagicLink: async () => ({ error: new Error('Not implemented') }),
  signUpWithEmail: async () => ({ error: new Error('Not implemented') }),
  signOut: async () => {},
  updateConfig: () => {},
  clearConfig: () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signInWithMagicLink = async (email: string): Promise<{ error: Error | null }> => {
    if (!supabase) {
      return { error: new Error('Supabase is not configured yet. Please provide your Project URL and Publishable Anon Key.') };
    }
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: typeof window !== 'undefined' ? window.location.origin : undefined,
        },
      });
      return { error: error ? new Error(error.message) : null };
    } catch (err: any) {
      return { error: new Error(err?.message || 'Failed to contact Supabase Auth.') };
    }
  };

  const signUpWithEmail = async (email: string, password?: string): Promise<{ error: Error | null }> => {
    if (!supabase) {
      return { error: new Error('Supabase is not configured yet. Please provide your Project URL and Publishable Anon Key.') };
    }
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password: password || Math.random().toString(36).slice(-12) + '!A1',
        options: {
          emailRedirectTo: typeof window !== 'undefined' ? window.location.origin : undefined,
        },
      });
      return { error: error ? new Error(error.message) : null };
    } catch (err: any) {
      return { error: new Error(err?.message || 'Failed to sign up with Supabase Auth.') };
    }
  };

  const signOut = async () => {
    try {
      if (supabase) {
        await supabase.auth.signOut();
      }
    } catch (err) {
      console.error('Supabase signOut error:', err);
    } finally {
      setUser(null);
      setSession(null);
    }
  };

  const updateConfig = (url: string, anonKey: string) => {
    localStorage.setItem('lifebalance_supabase_url', url.trim());
    localStorage.setItem('lifebalance_supabase_anon_key', anonKey.trim());
    window.location.reload();
  };

  const clearConfig = () => {
    localStorage.removeItem('lifebalance_supabase_url');
    localStorage.removeItem('lifebalance_supabase_anon_key');
    window.location.reload();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        isConfigured: isSupabaseConfigured,
        supabaseUrl: SUPABASE_URL,
        signInWithMagicLink,
        signUpWithEmail,
        signOut,
        updateConfig,
        clearConfig,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
