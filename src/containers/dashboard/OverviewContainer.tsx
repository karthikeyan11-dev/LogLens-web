import { type ReactElement, useCallback, useMemo } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';

import { extractApiErrorMessage } from '@/api/client';
import { LogFileSummaryProcessingStatusEnum } from '@/api/sdk';
import { type OverviewMetrics, OverviewView } from '@/components/dashboard/OverviewView';
import { APP_ROUTES, buildFileDetailRoute } from '@/constants/routes';
import type { DashboardOutletContext } from '@/containers/dashboard/DashboardLayoutContainer';
import { useLogFilesQuery } from '@/hooks/useLogQueries';

export function OverviewContainer(): ReactElement {
  const navigate = useNavigate();
  const { openUploadModal } = useOutletContext<DashboardOutletContext>();
  const filesQuery = useLogFilesQuery({ limit: 20 });

  const files = useMemo(() => filesQuery.data?.items ?? [], [filesQuery.data?.items]);

  const metrics = useMemo<OverviewMetrics>(() => {
    let activeJobs = 0;
    let totalParsedEntries = 0;
    let issuesDetected = 0;

    for (const file of files) {
      if (
        file.processingStatus === LogFileSummaryProcessingStatusEnum.Pending ||
        file.processingStatus === LogFileSummaryProcessingStatusEnum.Processing
      ) {
        activeJobs += 1;
      }
      totalParsedEntries += file.parsedEntryCount;
      issuesDetected +=
        file.severityCounts.fatal + file.severityCounts.error + file.severityCounts.warn;
    }

    return {
      totalFiles: files.length,
      activeJobs,
      totalParsedEntries,
      issuesDetected,
    };
  }, [files]);

  const recentFiles = useMemo(() => files.slice(0, 5), [files]);

  const errorMessage = filesQuery.isError ? extractApiErrorMessage(filesQuery.error) : null;

  const handleRetry = useCallback(() => {
    void filesQuery.refetch();
  }, [filesQuery]);

  const handleInspectFile = useCallback(
    (fileId: string) => {
      void navigate(buildFileDetailRoute(fileId));
    },
    [navigate],
  );

  const handleViewAllFiles = useCallback(() => {
    void navigate(APP_ROUTES.dashboardFiles);
  }, [navigate]);

  return (
    <OverviewView
      metrics={metrics}
      recentFiles={recentFiles}
      isLoading={filesQuery.isLoading}
      errorMessage={errorMessage}
      onRetry={handleRetry}
      onInspectFile={handleInspectFile}
      onViewAllFiles={handleViewAllFiles}
      onOpenUpload={openUploadModal}
    />
  );
}
