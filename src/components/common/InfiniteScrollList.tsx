import { type ReactElement, type ReactNode, useEffect, useRef } from 'react';

export type InfiniteScrollListProps = {
  readonly hasMore: boolean;
  readonly isLoadingMore: boolean;
  readonly loadingLabel: string;
  readonly onLoadMore: () => void;
  readonly className?: string;
  readonly children: ReactNode;
};

export function InfiniteScrollList({
  hasMore,
  isLoadingMore,
  loadingLabel,
  onLoadMore,
  className = '',
  children,
}: InfiniteScrollListProps): ReactElement {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = containerRef.current;
    const sentinel = sentinelRef.current;
    if (!root || !sentinel || !hasMore || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !isLoadingMore) {
          onLoadMore();
        }
      },
      { root, threshold: 0.1 },
    );

    observer.observe(sentinel);
    return () => {
      observer.disconnect();
    };
  }, [hasMore, isLoadingMore, onLoadMore]);

  const handleScroll = () => {
    const element = containerRef.current;
    if (!element || !hasMore || isLoadingMore) {
      return;
    }
    const distanceToBottom = element.scrollHeight - element.scrollTop - element.clientHeight;
    if (distanceToBottom <= 24) {
      onLoadMore();
    }
  };

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      className={`max-h-64 overflow-y-auto ${className}`.trim()}
    >
      {children}
      {hasMore ? <div ref={sentinelRef} className="h-2 w-full" aria-hidden="true" /> : null}
      {isLoadingMore ? (
        <p className="text-ink-subtle px-3 py-2 text-center text-[11px]">{loadingLabel}</p>
      ) : null}
    </div>
  );
}
