import { useQueryClient } from '@tanstack/react-query';
import { type ReactElement, type ReactNode, useCallback, useEffect, useState } from 'react';

import { ACCESS_TOKEN_REFRESHED_EVENT, AUTH_SESSION_EXPIRED_EVENT } from '@/api/client';
import type { UserProfile } from '@/api/sdk';
import { STORAGE_KEYS } from '@/constants/storageKeys';
import { AuthContext } from '@/context/authContextInstance';

export function AuthProvider({ children }: { readonly children: ReactNode }): ReactElement {
  const qc = useQueryClient();
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN),
  );
  const [user, setUser] = useState<UserProfile | null>(null);

  const setSession = useCallback(
    (nextToken: string, nextRefreshToken: string, nextUser: UserProfile) => {
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, nextToken);
      localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, nextRefreshToken);
      setToken(nextToken);
      setUser(nextUser);
    },
    [],
  );

  const clearSession = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    setToken(null);
    setUser(null);
    qc.clear();
  }, [qc]);

  useEffect(() => {
    const handleTokenRefreshed = (event: Event): void => {
      const nextToken = (event as CustomEvent<string>).detail;
      if (typeof nextToken === 'string' && nextToken.length > 0) {
        setToken(nextToken);
      }
    };

    const handleSessionExpired = (): void => {
      clearSession();
    };

    window.addEventListener(ACCESS_TOKEN_REFRESHED_EVENT, handleTokenRefreshed);
    window.addEventListener(AUTH_SESSION_EXPIRED_EVENT, handleSessionExpired);
    return () => {
      window.removeEventListener(ACCESS_TOKEN_REFRESHED_EVENT, handleTokenRefreshed);
      window.removeEventListener(AUTH_SESSION_EXPIRED_EVENT, handleSessionExpired);
    };
  }, [clearSession]);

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
