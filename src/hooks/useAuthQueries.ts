import { useQuery } from '@tanstack/react-query';

import { authApi } from '@/api/client';
import type { UserProfile } from '@/api/sdk';

export const AUTH_QUERY_KEYS = {
  me: ['auth', 'me'] as const,
};

export const useMeQuery = (enabled: boolean) =>
  useQuery<UserProfile>({
    queryKey: AUTH_QUERY_KEYS.me,
    queryFn: () => authApi.getMe(),
    enabled,
    retry: false,
  });
