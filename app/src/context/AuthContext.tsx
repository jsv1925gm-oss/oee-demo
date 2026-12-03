import React, { createContext, useContext, useEffect, useState } from 'react';
import { DEMO_USERS } from '../data/mock';
import { loadSession, REMEMBER_SESSION, saveSession } from '../storage';
import { User } from '../types';

interface AuthValue {
  user: User | null;
  loading: boolean;
  signIn: (login: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!REMEMBER_SESSION) {
      setLoading(false);
      return;
    }
    let alive = true;
    (async () => {
      const savedId = await loadSession();
      if (alive && savedId) {
        const found = DEMO_USERS.find((item) => item.id === savedId);
        if (found) setUser(found);
      }
      if (alive) setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, []);

  const signIn: AuthValue['signIn'] = async (login, password) => {
    const normalized = login.trim().toLowerCase();
    const found = DEMO_USERS.find(
      (item) => item.login === normalized && item.password === password,
    );
    if (!found) {
      return { ok: false, error: 'Неверный логин или пароль' };
    }
    if (REMEMBER_SESSION) await saveSession(found.id);
    setUser(found);
    return { ok: true };
  };

  const signOut = async () => {
    await saveSession(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth должен использоваться внутри AuthProvider');
  return ctx;
}
