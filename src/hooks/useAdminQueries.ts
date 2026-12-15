import { useQuery } from '@tanstack/react-query';

import { adminApi, type ListAdminInquiriesParams, type ListAdminUsersParams } from '@/api/client';
import type {
  AdminInquiryListResponse,
  AdminMetricsResponse,
  AdminUserListResponse,
} from '@/api/sdk';

export const ADMIN_QUERY_KEYS = {
  metrics: ['admin', 'metrics'] as const,
  usersRoot: ['admin', 'users'] as const,
  users: (params: ListAdminUsersParams) => ['admin', 'users', params] as const,
  inquiriesRoot: ['admin', 'inquiries'] as const,
  inquiries: (params: ListAdminInquiriesParams) => ['admin', 'inquiries', params] as const,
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

export const useAdminInquiriesQuery = (params: ListAdminInquiriesParams = {}) =>
  useQuery<AdminInquiryListResponse>({
    queryKey: ADMIN_QUERY_KEYS.inquiries(params),
    queryFn: () => adminApi.listInquiries(params),
  });
