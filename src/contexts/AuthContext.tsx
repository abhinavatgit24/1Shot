import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

interface Profile {
  id: string;
  username: string;
}

/** Stable auth email derived from username (Supabase requires an email for password auth). */
export function usernameToAuthEmail(username: string): string {
  const key = username
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  if (!key) throw new Error('Invalid username');
  return `${key}@1shot.internal`;
}

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signUp: (password: string, username: string) => Promise<void>;
  signIn: (username: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        loadProfile(session.user.id);
      } else {
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      (async () => {
        setUser(session?.user ?? null);
        if (session?.user) {
          await loadProfile(session.user.id);
        } else {
          setProfile(null);
          setLoading(false);
        }
      })();
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadProfile = async (userId: string) => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    setProfile(data);
    setLoading(false);
  };

  const signUp = async (password: string, username: string) => {
    const uname = username.trim().toLowerCase();
    if (!uname) throw new Error('Username is required');

    const email = usernameToAuthEmail(uname);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) throw error;
    if (!data.user) throw new Error('Failed to create user');

    const { error: profileError } = await supabase
      .from('profiles')
      .insert({ id: data.user.id, username: uname });

    if (profileError) throw profileError;
  };

  const signIn = async (username: string, password: string) => {
    const raw = username.trim();
    if (!raw) throw new Error('Username is required');

    const candidates = raw === raw.toLowerCase() ? [raw] : [raw, raw.toLowerCase()];
    let profile: { username: string } | null = null;
    let profileError: Error | null = null;

    for (const candidate of candidates) {
      const { data, error } = await supabase
        .from('profiles')
        .select('username')
        .eq('username', candidate)
        .maybeSingle();
      if (error) {
        profileError = error;
        break;
      }
      if (data) {
        profile = data;
        break;
      }
    }

    if (profileError) throw profileError;
    if (!profile) throw new Error('Invalid username or password');

    const email = usernameToAuthEmail(profile.username);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw new Error('Invalid username or password');
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
