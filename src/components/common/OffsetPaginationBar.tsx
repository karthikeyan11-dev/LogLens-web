import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';

import { AppButton } from '@/components/common/AppButton';
import { ADMIN_COPY } from '@/constants/admin';
import { buildPaginationWindow } from '@/utils/paginationWindow';

export type OffsetPaginationBarProps = {
  readonly itemCount: number;
  readonly page: number;
  readonly limit: number;
  readonly total: number;
  readonly hasMore: boolean;
  readonly isFetching: boolean;
  readonly entityLabel?: string | undefined;
  readonly limitSlot?: ReactNode;
  readonly onSelectPage: (page: number) => void;
  readonly onPreviousPage: () => void;
  readonly onNextPage: () => void;
};

export function OffsetPaginationBar({
  itemCount,
  page,
  limit,
  total,
  hasMore,
  isFetching,
  entityLabel = ADMIN_COPY.users.pagination.usersSuffix,
  limitSlot,
  onSelectPage,
  onPreviousPage,
  onNextPage,
}: OffsetPaginationBarProps): ReactElement | null {
  if (total === 0 || itemCount === 0) {
    return null;
  }

  const totalPages = Math.max(1, Math.ceil(total / limit));
  const hasPreviousPage = page > 1;
  const hasMoreBeyondKnown = page < totalPages && totalPages > Math.max(2, page);
  const tokens = buildPaginationWindow(page, totalPages, hasMoreBeyondKnown);

  return (
    <div className="border-hairline mt-auto flex flex-wrap items-center justify-between gap-3 border-t px-5 py-3.5">
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-ink-subtle text-xs tabular-nums">
          {ADMIN_COPY.users.pagination.pagePrefix} {page} {ADMIN_COPY.users.pagination.ofPrefix}{' '}
          {totalPages} · {ADMIN_COPY.users.pagination.showingPrefix} {itemCount}{' '}
          {ADMIN_COPY.users.pagination.ofPrefix} {total} {entityLabel}
        </p>
        {limitSlot}
      </div>

      <nav
        aria-label={ADMIN_COPY.users.pagination.navAriaLabel}
        className="flex flex-wrap items-center gap-1.5"
      >
        <AppButton
          variant="surface"
          size="sm"
          leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
          onClick={onPreviousPage}
          disabled={!hasPreviousPage || isFetching}
        >
          {ADMIN_COPY.users.pagination.previousLabel}
        </AppButton>

        {tokens.length > 0 ? (
          <div className="flex items-center gap-1">
            {tokens.map((token, index) => {
              if (token === 'ellipsis') {
                return (
                  <span
                    key={`ellipsis-${String(index)}`}
                    aria-hidden="true"
                    className="text-ink-subtle px-1.5 text-xs select-none"
                  >
                    {ADMIN_COPY.users.pagination.ellipsis}
                  </span>
                );
              }

              const isCurrent = token === page;
              return (
                <AppButton
                  key={token}
                  variant={isCurrent ? 'primary' : 'surface'}
                  size="sm"
                  ariaLabel={`${ADMIN_COPY.users.pagination.pageAriaPrefix} ${String(token)}`}
                  disabled={isFetching || isCurrent || token > totalPages}
                  onClick={() => {
                    onSelectPage(token);
                  }}
                  className="min-w-8 px-2.5 tabular-nums"
                >
                  {token}
                </AppButton>
              );
            })}
          </div>
        ) : null}

        <AppButton
          variant="surface"
          size="sm"
          rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
          onClick={onNextPage}
          disabled={!hasMore || isFetching}
        >
          {ADMIN_COPY.users.pagination.nextLabel}
        </AppButton>
      </nav>
    </div>
  );
}
