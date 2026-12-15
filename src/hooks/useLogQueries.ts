import { useInfiniteQuery, useQuery } from '@tanstack/react-query';

import {
  type ListFileErrorGroupsParams,
  type ListLogEntriesParams,
  type ListLogFilesParams,
  logsApi,
} from '@/api/client';
import {
  type ErrorGroupListResponse,
  type GetWorkspaceAnalyticsGranularityEnum,
  type LogAnalyticsResponse,
  type LogEntryListResponse,
  type LogFileListResponse,
  type LogFileSummary,
  LogFileSummaryProcessingStatusEnum,
  type LoggersResponse,
} from '@/api/sdk';
import {
  LOG_FILES_FILTER_LIMIT,
  LOG_POLL_INTERVAL_MS,
  LOGGERS_DEFAULT_LIMIT,
} from '@/constants/logs';

export const LOG_QUERY_KEYS = {
  files: (params: ListLogFilesParams) => ['logs', 'files', params] as const,
  filesInfinite: (search?: string) => ['logs', 'files-infinite', search ?? ''] as const,
  filesRoot: ['logs', 'files'] as const,
  fileDetail: (fileId: string) => ['logs', 'file', fileId] as const,
  entriesRoot: ['logs', 'entries'] as const,
  entries: (fileId: string | undefined, params: ListLogEntriesParams) =>
    ['logs', 'entries', fileId ?? 'all', params] as const,
  loggersRoot: ['logs', 'loggers'] as const,
  loggers: (fileId?: string, search?: string) =>
    ['logs', 'loggers', fileId ?? 'all', search ?? ''] as const,
  analyticsRoot: ['logs', 'analytics'] as const,
  workspaceAnalytics: (granularity?: GetWorkspaceAnalyticsGranularityEnum) =>
    ['logs', 'analytics', 'workspace', granularity ?? 'auto'] as const,
  fileAnalytics: (fileId: string, granularity?: GetWorkspaceAnalyticsGranularityEnum) =>
    ['logs', 'analytics', 'file', fileId, granularity ?? 'auto'] as const,
  errorGroupsRoot: ['logs', 'error-groups'] as const,
  fileErrorGroups: (fileId: string, params: ListFileErrorGroupsParams) =>
    ['logs', 'error-groups', fileId, params] as const,
};

const isActiveProcessing = (status: LogFileSummaryProcessingStatusEnum): boolean =>
  status === LogFileSummaryProcessingStatusEnum.Pending ||
  status === LogFileSummaryProcessingStatusEnum.Processing;

export const useLogFilesQuery = (params: ListLogFilesParams = {}) =>
  useQuery<LogFileListResponse>({
    queryKey: LOG_QUERY_KEYS.files(params),
    queryFn: () => logsApi.listLogFiles(params),
    refetchInterval: (query) => {
      const items = query.state.data?.items ?? [];
      return items.some((item) => isActiveProcessing(item.processingStatus))
        ? LOG_POLL_INTERVAL_MS
        : false;
    },
  });

export const useInfiniteLogFilesQuery = (search?: string, enabled = true) =>
  useInfiniteQuery<LogFileListResponse>({
    queryKey: LOG_QUERY_KEYS.filesInfinite(search),
    initialPageParam: undefined as string | undefined,
    enabled,
    queryFn: ({ pageParam }) => {
      const trimmedSearch = search?.trim();
      return logsApi.listLogFiles({
        cursor: typeof pageParam === 'string' ? pageParam : undefined,
        limit: LOG_FILES_FILTER_LIMIT,
        search: trimmedSearch && trimmedSearch.length > 0 ? trimmedSearch : undefined,
      });
    },
    getNextPageParam: (lastPage) =>
      lastPage.pageInfo.hasNextPage ? (lastPage.pageInfo.nextCursor ?? undefined) : undefined,
  });

export const useLogFileQuery = (fileId: string) =>
  useQuery<LogFileSummary>({
    queryKey: LOG_QUERY_KEYS.fileDetail(fileId),
    queryFn: () => logsApi.getLogFileById(fileId),
    enabled: Boolean(fileId),
    refetchInterval: (query) => {
      const status = query.state.data?.processingStatus;
      return status && isActiveProcessing(status) ? LOG_POLL_INTERVAL_MS : false;
    },
  });

export const useLogEntriesQuery = (fileId: string | undefined, params: ListLogEntriesParams = {}) =>
  useQuery<LogEntryListResponse>({
    queryKey: LOG_QUERY_KEYS.entries(fileId, params),
    queryFn: () =>
      fileId ? logsApi.listLogFileEntries(fileId, params) : logsApi.listAllLogEntries(params),
  });

export const useInfiniteLogEntryLoggersQuery = (fileId?: string, search?: string) =>
  useInfiniteQuery<LoggersResponse>({
    queryKey: LOG_QUERY_KEYS.loggers(fileId, search),
    initialPageParam: 1,
    queryFn: ({ pageParam }) => {
      const trimmedSearch = search?.trim();
      return logsApi.listLogEntryLoggers({
        fileId,
        search: trimmedSearch && trimmedSearch.length > 0 ? trimmedSearch : undefined,
        page: typeof pageParam === 'number' ? pageParam : 1,
        limit: LOGGERS_DEFAULT_LIMIT,
      });
    },
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.page + 1 : undefined),
  });

export const useWorkspaceAnalyticsQuery = (granularity?: GetWorkspaceAnalyticsGranularityEnum) =>
  useQuery<LogAnalyticsResponse>({
    queryKey: LOG_QUERY_KEYS.workspaceAnalytics(granularity),
    queryFn: () => logsApi.getWorkspaceAnalytics(granularity),
  });

export const useFileAnalyticsQuery = (
  fileId: string,
  granularity?: GetWorkspaceAnalyticsGranularityEnum,
) =>
  useQuery<LogAnalyticsResponse>({
    queryKey: LOG_QUERY_KEYS.fileAnalytics(fileId, granularity),
    queryFn: () => logsApi.getFileAnalytics(fileId, granularity),
    enabled: Boolean(fileId),
  });

export const useFileErrorGroupsQuery = (fileId: string, params: ListFileErrorGroupsParams = {}) =>
  useQuery<ErrorGroupListResponse>({
    queryKey: LOG_QUERY_KEYS.fileErrorGroups(fileId, params),
    queryFn: () => logsApi.listFileErrorGroups(fileId, params),
    enabled: Boolean(fileId),
  });
