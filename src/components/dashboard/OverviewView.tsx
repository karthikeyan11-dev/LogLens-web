import { Activity, AlertTriangle, FileText, ScrollText } from 'lucide-react';
import type { ReactElement } from 'react';

import type { LogAnalyticsResponse, LogFileSummary } from '@/api/sdk';
import { ActivityTimelineCard } from '@/components/dashboard/ActivityTimelineCard';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { RecentLogFilesCard } from '@/components/dashboard/RecentLogFilesCard';
import { DASHBOARD_COPY } from '@/constants/dashboard';
import { formatCount } from '@/utils/formatters';

export type OverviewMetrics = {
  readonly totalFiles: number;
  readonly activeJobs: number;
  readonly totalParsedEntries: number;
  readonly issuesDetected: number;
};

export type OverviewViewProps = {
  readonly metrics: OverviewMetrics;
  readonly recentFiles: readonly LogFileSummary[];
  readonly analytics: LogAnalyticsResponse | null;
  readonly isAnalyticsLoading: boolean;
  readonly analyticsErrorMessage: string | null;
  readonly isLoading: boolean;
  readonly errorMessage: string | null;
  readonly onRetry: () => void;
  readonly onRetryAnalytics: () => void;
  readonly onInspectFile: (fileId: string) => void;
  readonly onViewAllFiles: () => void;
  readonly onOpenUpload: () => void;
};

export function OverviewView({
  metrics,
  recentFiles,
  analytics,
  isAnalyticsLoading,
  analyticsErrorMessage,
  isLoading,
  errorMessage,
  onRetry,
  onRetryAnalytics,
  onInspectFile,
  onViewAllFiles,
  onOpenUpload,
}: OverviewViewProps): ReactElement {
  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label={DASHBOARD_COPY.overview.metrics.totalFilesLabel}
          value={formatCount(metrics.totalFiles)}
          hint={DASHBOARD_COPY.overview.metrics.totalFilesHint}
          icon={<FileText className="h-4 w-4" />}
          isLoading={isLoading}
        />
        <MetricCard
          label={DASHBOARD_COPY.overview.metrics.activeJobsLabel}
          value={formatCount(metrics.activeJobs)}
          hint={DASHBOARD_COPY.overview.metrics.activeJobsHint}
          icon={<Activity className="h-4 w-4" />}
          isLoading={isLoading}
        />
        <MetricCard
          label={DASHBOARD_COPY.overview.metrics.parsedEntriesLabel}
          value={formatCount(metrics.totalParsedEntries)}
          hint={DASHBOARD_COPY.overview.metrics.parsedEntriesHint}
          icon={<ScrollText className="h-4 w-4" />}
          isLoading={isLoading}
        />
        <MetricCard
          label={DASHBOARD_COPY.overview.metrics.issuesDetectedLabel}
          value={formatCount(metrics.issuesDetected)}
          hint={DASHBOARD_COPY.overview.metrics.issuesDetectedHint}
          icon={<AlertTriangle className="h-4 w-4" />}
          isLoading={isLoading}
        />
      </section>

      <ActivityTimelineCard
        analytics={analytics}
        isLoading={isAnalyticsLoading}
        errorMessage={analyticsErrorMessage}
        onRetry={onRetryAnalytics}
      />

      <RecentLogFilesCard
        files={recentFiles}
        isLoading={isLoading}
        errorMessage={errorMessage}
        onRetry={onRetry}
        onInspectFile={onInspectFile}
        onViewAllFiles={onViewAllFiles}
        onOpenUpload={onOpenUpload}
      />
    </div>
  );
}
