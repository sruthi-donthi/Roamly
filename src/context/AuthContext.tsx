import React, { createContext, useCallback, useEffect, useState } from 'react';
import { DEFAULT_USER } from '@/data/seedTrips';
import { readStorage, removeStorage, writeStorage } from '@/services/storage';
import { TravelPreferences, UserProfile } from '@/types';
import { generateId } from '@/utils/format';

const AUTH_SESSION_KEY = 'roamly_auth_session_v1';
const AUTH_ACCOUNTS_KEY = 'roamly_accounts_v1';

interface StoredAccount {
  profile: UserProfile;
  password: string;
}

interface AuthContextValue {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  loginDemo: () => Promise<void>;
  signup: (fullName: string, email: string, password: string) => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  updateProfile: (updates: Partial<Pick<UserProfile, 'fullName' | 'email' | 'homeCity' | 'bio'>>) => void;
  updatePreferences: (preferences: TravelPreferences) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function getSeededAccounts(): StoredAccount[] {
  const existing = readStorage<StoredAccount[] | null>(AUTH_ACCOUNTS_KEY, null);
  if (existing && existing.length > 0) return existing;
  const seeded: StoredAccount[] = [
    {
      profile: DEFAULT_USER,
      password: 'Roamly2026!',
    },
  ];
  writeStorage(AUTH_ACCOUNTS_KEY, seeded);
  return seeded;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedSession = readStorage<UserProfile | null>(AUTH_SESSION_KEY, null);
    if (savedSession) {
      setUser(savedSession);
    }
    setIsLoading(false);
  }, []);

  const persistUser = useCallback((profile: UserProfile) => {
    setUser(profile);
    writeStorage(AUTH_SESSION_KEY, profile);
    const accounts = getSeededAccounts();
    const updated = accounts.map((acc) =>
      acc.profile.id === profile.id ? { ...acc, profile } : acc
    );
    writeStorage(AUTH_ACCOUNTS_KEY, updated);
  }, []);

  const login = useCallback(
    async (email: string, password: string, rememberMe = true) => {
      await new Promise((r) => setTimeout(r, 450));
      const normalized = email.trim().toLowerCase();
      const accounts = getSeededAccounts();
      const found = accounts.find((acc) => acc.profile.email.toLowerCase() === normalized);

      if (found) {
        if (found.password !== password) {
          throw new Error('Incorrect email or password. Try clara@roamly.travel / Roamly2026! or create a new account.');
        }
        setUser(found.profile);
        if (rememberMe) {
          writeStorage(AUTH_SESSION_KEY, found.profile);
        }
        return;
      }

      throw new Error('No Roamly account found for that email. Please sign up first or use the Demo Account.');
    },
    []
  );

  const loginDemo = useCallback(async () => {
    await new Promise((r) => setTimeout(r, 300));
    const accounts = getSeededAccounts();
    const demo = accounts[0]?.profile || DEFAULT_USER;
    setUser(demo);
    writeStorage(AUTH_SESSION_KEY, demo);
  }, []);

  const signup = useCallback(async (fullName: string, email: string, password: string) => {
    await new Promise((r) => setTimeout(r, 500));
    const normalized = email.trim().toLowerCase();
    const accounts = getSeededAccounts();
    const exists = accounts.some((acc) => acc.profile.email.toLowerCase() === normalized);
    if (exists) {
      throw new Error('An account with this email already exists. Please log in instead.');
    }

    const newProfile: UserProfile = {
      id: generateId('user'),
      fullName: fullName.trim(),
      email: normalized,
      homeCity: 'San Francisco, CA',
      bio: 'Explorer building thoughtful itineraries with Roamly.',
      avatar:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
      memberSince: String(new Date().getFullYear()),
      preferences: DEFAULT_USER.preferences,
    };

    const nextAccounts = [...accounts, { profile: newProfile, password }];
    writeStorage(AUTH_ACCOUNTS_KEY, nextAccounts);
    setUser(newProfile);
    writeStorage(AUTH_SESSION_KEY, newProfile);
  }, []);

  const requestPasswordReset = useCallback(async (email: string) => {
    await new Promise((r) => setTimeout(r, 450));
    if (!email.trim()) {
      throw new Error('Please enter an email address.');
    }
  }, []);

  const updateProfile = useCallback(
    (updates: Partial<Pick<UserProfile, 'fullName' | 'email' | 'homeCity' | 'bio'>>) => {
      if (!user) return;
      persistUser({ ...user, ...updates });
    },
    [user, persistUser]
  );

  const updatePreferences = useCallback(
    (preferences: TravelPreferences) => {
      if (!user) return;
      persistUser({ ...user, preferences });
    },
    [user, persistUser]
  );

  const logout = useCallback(() => {
    setUser(null);
    removeStorage(AUTH_SESSION_KEY);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        loginDemo,
        signup,
        requestPasswordReset,
        updateProfile,
        updatePreferences,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
