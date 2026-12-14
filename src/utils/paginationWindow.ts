export type PaginationToken = number | 'ellipsis';

export function buildPaginationWindow(
  currentPage: number,
  knownPages: number,
  hasMoreBeyondKnown: boolean,
): readonly PaginationToken[] {
  const safeKnownPages = Math.max(1, knownPages);

  if (safeKnownPages <= 2 && !hasMoreBeyondKnown) {
    return [];
  }

  if (currentPage <= 2) {
    return [1, 2, 'ellipsis'];
  }

  if (currentPage === 3) {
    return hasMoreBeyondKnown ? [1, 2, 3, 'ellipsis'] : [1, 2, 3];
  }

  return hasMoreBeyondKnown
    ? [1, 2, 'ellipsis', currentPage, 'ellipsis']
    : [1, 2, 'ellipsis', currentPage];
}
