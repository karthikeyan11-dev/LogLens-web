import { useCallback, useState } from 'react';

export type CursorPaginationState = {
  readonly currentPage: number;
  readonly currentCursor: string | undefined;
  readonly knownPages: number;
  readonly hasPreviousPage: boolean;
  readonly syncNextCursor: (nextCursor: string | null | undefined, hasNextPage: boolean) => void;
  readonly goToPage: (page: number) => void;
  readonly goToPrevious: () => void;
  readonly goToNext: () => void;
  readonly reset: () => void;
};

export function useCursorPagination(): CursorPaginationState {
  const [cursors, setCursors] = useState<(string | undefined)[]>([undefined]);
  const [currentPage, setCurrentPage] = useState(1);

  const syncNextCursor = useCallback(
    (nextCursor: string | null | undefined, hasNextPage: boolean) => {
      setCursors((prev) => {
        if (!hasNextPage || !nextCursor) {
          if (prev.length > currentPage) {
            return prev.slice(0, currentPage);
          }
          return prev;
        }

        if (prev[currentPage] === nextCursor && prev.length >= currentPage + 1) {
          return prev;
        }

        const next = prev.slice(0, currentPage);
        next[currentPage] = nextCursor;
        return next;
      });
    },
    [currentPage],
  );

  const goToPage = useCallback(
    (page: number) => {
      if (page >= 1 && page <= cursors.length) {
        setCurrentPage(page);
      }
    },
    [cursors.length],
  );

  const goToPrevious = useCallback(() => {
    setCurrentPage((prev) => Math.max(1, prev - 1));
  }, []);

  const goToNext = useCallback(() => {
    setCurrentPage((prev) => (prev < cursors.length ? prev + 1 : prev));
  }, [cursors.length]);

  const reset = useCallback(() => {
    setCursors([undefined]);
    setCurrentPage(1);
  }, []);

  return {
    currentPage,
    currentCursor: cursors[currentPage - 1],
    knownPages: cursors.length,
    hasPreviousPage: currentPage > 1,
    syncNextCursor,
    goToPage,
    goToPrevious,
    goToNext,
    reset,
  };
}
