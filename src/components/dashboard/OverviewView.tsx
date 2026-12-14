import { Activity, AlertTriangle, FileText, ScrollText } from 'lucide-react';
import type { ReactElement } from 'react';

import type {
  ListAllLogEntriesSeverityEnum,
  LogAnalyticsResponse,
  LogFileSummary,
} from '@/api/sdk';
import { ActivityTimelineCard } from '@/components/dashboard/ActivityTimelineCard';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { RecentLogFilesCard } from '@/components/dashboard/RecentLogFilesCard';
import { SeverityDistributionCard } from '@/components/dashboard/SeverityDistributionCard';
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
  readonly onSelectSeverity: (severity: ListAllLogEntriesSeverityEnum) => void;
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
  onSelectSeverity,
}: OverviewViewProps): ReactElement {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="flex flex-col lg:col-span-7 xl:col-span-8 [&>section]:flex-1">
        <ActivityTimelineCard
          analytics={analytics}
          isLoading={isAnalyticsLoading}
          errorMessage={analyticsErrorMessage}
          onRetry={onRetryAnalytics}
        />
      </div>

      <section className="grid grid-cols-2 gap-4 lg:col-span-5 xl:col-span-4">
        <MetricCard
          label={DASHBOARD_COPY.overview.metrics.totalFilesLabel}
          value={formatCount(metrics.totalFiles)}
          hint={DASHBOARD_COPY.overview.metrics.totalFilesHint}
          icon={<FileText className="h-4 w-4" />}
          isLoading={isLoading}
          square
        />
        <MetricCard
          label={DASHBOARD_COPY.overview.metrics.activeJobsLabel}
          value={formatCount(metrics.activeJobs)}
          hint={DASHBOARD_COPY.overview.metrics.activeJobsHint}
          icon={<Activity className="h-4 w-4" />}
          isLoading={isLoading}
          square
        />
        <MetricCard
          label={DASHBOARD_COPY.overview.metrics.parsedEntriesLabel}
          value={formatCount(metrics.totalParsedEntries)}
          hint={DASHBOARD_COPY.overview.metrics.parsedEntriesHint}
          icon={<ScrollText className="h-4 w-4" />}
          isLoading={isLoading}
          square
        />
        <MetricCard
          label={DASHBOARD_COPY.overview.metrics.issuesDetectedLabel}
          value={formatCount(metrics.issuesDetected)}
          hint={DASHBOARD_COPY.overview.metrics.issuesDetectedHint}
          icon={<AlertTriangle className="h-4 w-4" />}
          isLoading={isLoading}
          square
        />
      </section>

      <div className="flex flex-col lg:col-span-7 xl:col-span-8 [&>section]:flex-1">
        <RecentLogFilesCard
          files={recentFiles}
          isLoading={isLoading}
          errorMessage={errorMessage}
          onRetry={onRetry}
          onInspectFile={onInspectFile}
          onViewAllFiles={onViewAllFiles}
        />
      </div>

      <div className="flex flex-col lg:col-span-5 xl:col-span-4 [&>section]:flex-1">
        <SeverityDistributionCard
          analytics={analytics}
          isLoading={isAnalyticsLoading}
          errorMessage={analyticsErrorMessage}
          onRetry={onRetryAnalytics}
          onSelectSeverity={onSelectSeverity}
        />
      </div>
    </div>
  );
}
