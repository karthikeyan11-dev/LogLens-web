import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';

import { AppButton } from '@/components/common/AppButton';
import { PAGINATION_COPY } from '@/constants/logs';
import { buildPaginationWindow } from '@/utils/paginationWindow';

export type CursorPaginationBarProps = {
  readonly itemCount: number;
  readonly pageNumber: number;
  readonly knownPages: number;
  readonly hasPreviousPage: boolean;
  readonly hasNextPage: boolean;
  readonly isFetching: boolean;
  readonly limitSlot?: ReactNode;
  readonly onSelectPage: (page: number) => void;
  readonly onPreviousPage: () => void;
  readonly onNextPage: () => void;
};

export function CursorPaginationBar({
  itemCount,
  pageNumber,
  knownPages,
  hasPreviousPage,
  hasNextPage,
  isFetching,
  limitSlot,
  onSelectPage,
  onPreviousPage,
  onNextPage,
}: CursorPaginationBarProps): ReactElement | null {
  if (itemCount === 0) {
    return null;
  }

  const tokens = buildPaginationWindow(pageNumber, knownPages, hasNextPage);

  return (
    <div className="border-hairline mt-auto flex flex-wrap items-center justify-between gap-3 border-t px-5 py-3.5">
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-ink-subtle text-xs tabular-nums">
          {PAGINATION_COPY.pagePrefix} {pageNumber} · {PAGINATION_COPY.showingPrefix} {itemCount}{' '}
          {PAGINATION_COPY.itemsSuffix}
          {!hasNextPage ? ` · ${PAGINATION_COPY.endOfResults}` : ''}
        </p>
        {limitSlot}
      </div>

      <nav
        aria-label={PAGINATION_COPY.navAriaLabel}
        className="flex flex-wrap items-center gap-1.5"
      >
        <AppButton
          variant="surface"
          size="sm"
          leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
          onClick={onPreviousPage}
          disabled={!hasPreviousPage || isFetching}
        >
          {PAGINATION_COPY.previousLabel}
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
                    {PAGINATION_COPY.ellipsis}
                  </span>
                );
              }

              const isCurrent = token === pageNumber;
              return (
                <AppButton
                  key={`page-${String(token)}`}
                  variant={isCurrent ? 'primary' : 'surface'}
                  size="sm"
                  ariaLabel={`${PAGINATION_COPY.pageAriaPrefix} ${String(token)}`}
                  className="min-w-8 px-2.5 tabular-nums"
                  disabled={isFetching || isCurrent}
                  onClick={() => {
                    onSelectPage(token);
                  }}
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
          disabled={!hasNextPage || isFetching}
        >
          {PAGINATION_COPY.nextLabel}
        </AppButton>
      </nav>
    </div>
  );
}
