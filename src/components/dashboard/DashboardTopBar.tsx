import { Menu, Plus } from 'lucide-react';
import type { ReactElement } from 'react';

import { AppButton } from '@/components/common/AppButton';
import { DASHBOARD_COPY } from '@/constants/dashboard';

export type DashboardTopBarProps = {
  readonly breadcrumb: string;
  readonly title: string;
  readonly subtitle: string;
  readonly showUploadButton?: boolean;
  readonly onOpenUpload: () => void;
  readonly onOpenMenu: () => void;
};

export function DashboardTopBar({
  breadcrumb,
  title,
  subtitle,
  showUploadButton = true,
  onOpenUpload,
  onOpenMenu,
}: DashboardTopBarProps): ReactElement {
  return (
    <header className="border-hairline flex flex-col gap-4 border-b px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
      <div className="flex items-start gap-3">
        <AppButton
          variant="surface"
          size="sm"
          ariaLabel={DASHBOARD_COPY.topBar.openMenuAria}
          onClick={onOpenMenu}
          className="mt-1 px-2 lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </AppButton>

        <div>
          <p className="text-ink-subtle text-[11px] font-semibold tracking-wider uppercase">
            {breadcrumb}
          </p>
          <h1 className="text-ink mt-0.5 text-xl font-bold tracking-tight sm:text-2xl">{title}</h1>
          <p className="text-ink-muted mt-0.5 text-xs sm:text-sm">{subtitle}</p>
        </div>
      </div>

      {showUploadButton ? (
        <div className="flex items-center">
          <AppButton
            variant="primary"
            size="sm"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={onOpenUpload}
            className="h-9 rounded-lg px-4"
          >
            {DASHBOARD_COPY.topBar.uploadButton}
          </AppButton>
        </div>
      ) : null}
    </header>
  );
}
