import type { ReactElement } from 'react';

export type TableSkeletonProps = {
  readonly columns?: number;
  readonly rows?: number;
  readonly showHeader?: boolean;
};

export function TableSkeleton({
  columns = 5,
  rows = 6,
  showHeader = true,
}: TableSkeletonProps): ReactElement {
  const columnKeys = Array.from({ length: columns }, (_, idx) => idx);
  const rowKeys = Array.from({ length: rows }, (_, idx) => idx);

  return (
    <div role="status" aria-busy="true" className="w-full overflow-x-auto">
      <div className="min-w-[680px]">
        {showHeader ? (
          <div className="border-hairline bg-surface-elevated/60 flex items-center gap-4 border-b px-5 py-3.5">
            {columnKeys.map((col) => (
              <div
                key={col}
                className={`bg-surface-elevated h-3 rounded ${col === 0 ? 'w-32' : 'flex-1'}`}
              />
            ))}
          </div>
        ) : null}

        <div className="divide-hairline divide-y">
          {rowKeys.map((row) => (
            <div key={row} className="flex items-center gap-4 px-5 py-4">
              {columnKeys.map((col) => (
                <div
                  key={col}
                  className={`bg-surface-elevated h-3.5 rounded ${col === 0 ? 'w-40' : 'flex-1'}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
