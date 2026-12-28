import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '@messenger/shared';
import { api } from '../services/api';

export interface StoredAccount {
  token: string;
  user: User;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  accounts: StoredAccount[];
  activeIndex: number;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string, displayName: string, email?: string) => Promise<void>;
  logout: () => void;
  switchAccount: (index: number) => void;
  refreshUser: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

const ACCOUNTS_KEY = 'messenger_accounts';
const ACTIVE_KEY = 'messenger_active_account';

const loadAccounts = (): StoredAccount[] => {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  const token = localStorage.getItem('token');
  const userRaw = localStorage.getItem('user');
  if (token && userRaw) {
    try {
      return [{ token, user: JSON.parse(userRaw) }];
    } catch {
      return [];
    }
  }
  return [];
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [accounts, setAccounts] = useState<StoredAccount[]>(loadAccounts);
  const [activeIndex, setActiveIndex] = useState<number>(() => {
    const idx = Number(localStorage.getItem(ACTIVE_KEY) || '0');
    const list = loadAccounts();
    return idx >= 0 && idx < list.length ? idx : 0;
  });
  const [loading, setLoading] = useState(true);

  const user = accounts[activeIndex]?.user || null;
  const token = accounts[activeIndex]?.token || null;

  const persist = (nextAccounts: StoredAccount[], nextIndex: number) => {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(nextAccounts));
    localStorage.setItem(ACTIVE_KEY, String(nextIndex));
    const active = nextAccounts[nextIndex];
    if (active) {
      localStorage.setItem('token', active.token);
      localStorage.setItem('user', JSON.stringify(active.user));
    } else {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  };

  const addAccount = (newToken: string, newUser: User) => {
    const existing = accounts.findIndex((a) => a.user.id === newUser.id);
    let next: StoredAccount[];
    let nextIndex: number;
    if (existing >= 0) {
      next = accounts.map((a, i) => (i === existing ? { token: newToken, user: newUser } : a));
      nextIndex = existing;
    } else {
      next = [...accounts, { token: newToken, user: newUser }];
      nextIndex = next.length - 1;
    }
    setAccounts(next);
    setActiveIndex(nextIndex);
    persist(next, nextIndex);
  };

  const login = async (username: string, password: string) => {
    const data = await api.post('/auth/login', { username, password });
    addAccount(data.token, data.user);
  };

  const register = async (username: string, password: string, displayName: string, email?: string) => {
    const data = await api.post('/auth/register', { username, password, displayName, email });
    addAccount(data.token, data.user);
  };

  const logout = () => {
    const next = accounts.filter((_, i) => i !== activeIndex);
    if (next.length > 0) {
      persist(next, 0);
      setAccounts(next);
      setActiveIndex(0);
    } else {
      localStorage.removeItem(ACCOUNTS_KEY);
      localStorage.removeItem(ACTIVE_KEY);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setAccounts([]);
      setActiveIndex(0);
    }
    window.location.reload();
  };

  const switchAccount = (index: number) => {
    if (index === activeIndex || !accounts[index]) return;
    persist(accounts, index);
    setActiveIndex(index);
    window.location.reload();
  };

  const refreshUser = async () => {
    const active = accounts[activeIndex];
    if (!active) return;
    try {
      const fresh = await api.get('/users/me');
      const next = accounts.map((a, i) => (i === activeIndex ? { ...a, user: fresh } : a));
      setAccounts(next);
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(next));
      localStorage.setItem('user', JSON.stringify(fresh));
    } catch {
      // token may be invalid — keep current state
    }
  };

  useEffect(() => {
    if (accounts[activeIndex]) {
      refreshUser();
    }
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        accounts,
        activeIndex,
        login,
        register,
        logout,
        switchAccount,
        refreshUser,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
