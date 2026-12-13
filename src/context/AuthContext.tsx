import { useQueryClient } from '@tanstack/react-query';
import { type ReactElement, type ReactNode, useCallback, useState } from 'react';

import type { UserProfile } from '@/api/sdk';
import { STORAGE_KEYS } from '@/constants/storageKeys';
import { AuthContext } from '@/context/authContextInstance';

export function AuthProvider({ children }: { readonly children: ReactNode }): ReactElement {
  const qc = useQueryClient();
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN),
  );
  const [user, setUser] = useState<UserProfile | null>(null);

  const setSession = useCallback((nextToken: string, nextUser: UserProfile) => {
    localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, nextToken);
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    setToken(null);
    setUser(null);
    qc.clear();
  }, [qc]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: token !== null,
        setSession,
        clearSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
