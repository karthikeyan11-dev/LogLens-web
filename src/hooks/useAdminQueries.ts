import { useQuery } from '@tanstack/react-query';

import { adminApi, type ListAdminUsersParams } from '@/api/client';
import type { AdminMetricsResponse, AdminUserListResponse } from '@/api/sdk';

export const ADMIN_QUERY_KEYS = {
  metrics: ['admin', 'metrics'] as const,
  usersRoot: ['admin', 'users'] as const,
  users: (params: ListAdminUsersParams) => ['admin', 'users', params] as const,
};

export const useAdminMetricsQuery = () =>
  useQuery<AdminMetricsResponse>({
    queryKey: ADMIN_QUERY_KEYS.metrics,
    queryFn: () => adminApi.getMetrics(),
  });

export const useAdminUsersQuery = (params: ListAdminUsersParams = {}) =>
  useQuery<AdminUserListResponse>({
    queryKey: ADMIN_QUERY_KEYS.users(params),
    queryFn: () => adminApi.listUsers(params),
  });
