'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import type { Language } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/client';

export interface UserProfile {
  id: string;
  full_name: string | null;
  role: 'farmer' | 'officer';
  preferred_language: Language;
  district: string | null;
  state: string | null;
}

interface AppContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  user: User | null;
  profile: UserProfile | null;
  authLoading: boolean;
  refreshAuth: () => Promise<void>;
}

const AppContext = createContext<AppContextValue>({
  lang: 'en',
  setLang: () => {},
  user: null,
  profile: null,
  authLoading: true,
  refreshAuth: async () => {},
});

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>('en');
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const setLang = (next: Language) => {
    setLangState(next);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('bijuka_lang', next);
    }
  };

  const refreshAuth = async () => {
    try {
      const supabase = createClient();
      const {
        data: { user: currentUser },
      } = await supabase.auth.getUser();
      setUser(currentUser);

      if (currentUser) {
        const { data: prof } = await supabase
          .from('profiles')
          .select('id, full_name, role, preferred_language, district, state')
          .eq('id', currentUser.id)
          .single();
        if (prof) {
          setProfile(prof as UserProfile);
        }
      } else {
        setProfile(null);
      }
    } catch {
      setUser(null);
      setProfile(null);
    } finally {
      setAuthLoading(false);
    }
  };

  useEffect(() => {
    const saved = typeof window !== 'undefined' ? window.localStorage.getItem('bijuka_lang') : null;
    if (saved === 'en' || saved === 'hi' || saved === 'mr') {
      setLangState(saved);
    }

    refreshAuth();

    let unsubscribe: (() => void) | undefined;
    try {
      const supabase = createClient();
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user ?? null);
        if (session?.user) {
          refreshAuth();
        } else {
          setProfile(null);
          setAuthLoading(false);
        }
      });
      unsubscribe = () => data.subscription.unsubscribe();
    } catch {
      // Env missing during build/preview fallback
    }

    return () => {
      unsubscribe?.();
    };
  }, []);

  return (
    <AppContext.Provider value={{ lang, setLang, user, profile, authLoading, refreshAuth }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
