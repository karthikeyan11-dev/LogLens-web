import { createContext } from 'react';

import type { UserProfile } from '@/api/sdk';

export type AuthContextValue = {
  readonly user: UserProfile | null;
  readonly token: string | null;
  readonly isAuthenticated: boolean;
  readonly isUserLoading?: boolean;
  readonly setSession: (token: string, refreshToken: string, user: UserProfile) => void;
  readonly clearSession: () => void;
};

export const AuthContext = createContext<AuthContextValue | null>(null);
