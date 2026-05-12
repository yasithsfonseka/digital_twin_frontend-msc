// auth/AuthContext.tsx
import React, { createContext, useState, useEffect } from 'react';
// ✅ correct
import AsyncStorage from '@react-native-async-storage/async-storage';


type AuthState = {
  userId: string | null;
  token: string | null;
  loading: boolean;
};

type AuthContextType = {
  auth: AuthState;
  login: (userId: string, token: string) => Promise<void>;
  logout: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextType>({
  auth: { userId: null, token: null, loading: true },
  login: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [auth, setAuth] = useState<AuthState>({
    userId: null,
    token: null,
    loading: true,
  });

  useEffect(() => {
    const load = async () => {
      try {
        const stored = await AsyncStorage.getItem('auth');
        if (stored) {
          const parsed = JSON.parse(stored);
          setAuth({ ...parsed, loading: false });
        } else {
          setAuth({ userId: null, token: null, loading: false });
        }
      } catch {
        setAuth({ userId: null, token: null, loading: false });
      }
    };
    load();
  }, []);

  const login = async (userId: string, token: string) => {
    const newState = { userId, token, loading: false };
    setAuth(newState);
    await AsyncStorage.setItem('auth', JSON.stringify(newState));
  };

  const logout = async () => {
    setAuth({ userId: null, token: null, loading: false });
    await AsyncStorage.removeItem('auth');
  };

  return (
    <AuthContext.Provider value={{ auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}