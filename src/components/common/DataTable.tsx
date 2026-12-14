import type { ReactElement, ReactNode } from 'react';

import { ErrorState } from '@/components/common/ErrorState';
import { TableSkeleton } from '@/components/common/TableSkeleton';

export type DataTableColumn<T> = {
  readonly key: string;
  readonly header: string;
  readonly align?: 'left' | 'right';
  readonly headerClassName?: string;
  readonly cellClassName?: string;
  readonly render: (row: T) => ReactNode;
};

export type DataTableProps<T> = {
  readonly columns: readonly DataTableColumn<T>[];
  readonly rows: readonly T[];
  readonly getRowKey: (row: T) => string;
  readonly isLoading: boolean;
  readonly errorMessage: string | null;
  readonly onRetry?: (() => void) | undefined;
  readonly emptyTitle: string;
  readonly emptyDescription: string;
  readonly onRowClick?: ((row: T) => void) | undefined;
  readonly skeletonRows?: number;
  readonly minWidthClassName?: string;
};

export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  isLoading,
  errorMessage,
  onRetry,
  emptyTitle,
  emptyDescription,
  onRowClick,
  skeletonRows = 6,
  minWidthClassName = 'min-w-[780px]',
}: DataTableProps<T>): ReactElement {
  if (isLoading) {
    return <TableSkeleton columns={columns.length} rows={skeletonRows} />;
  }

  if (errorMessage) {
    return <ErrorState variant="table" message={errorMessage} onRetry={onRetry} />;
  }

  if (rows.length === 0) {
    return (
      <div className="px-6 py-12 text-center">
        <p className="text-ink text-sm font-semibold">{emptyTitle}</p>
        <p className="text-ink-muted mt-1 text-xs">{emptyDescription}</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-x-auto">
      <table className={`w-full border-collapse text-left text-xs ${minWidthClassName}`}>
        <thead className="bg-surface-elevated/60">
          <tr className="border-hairline text-ink-subtle border-b text-xs font-semibold tracking-wider uppercase">
            {columns.map((column, index) => {
              const isEdge = index === 0 || index === columns.length - 1;
              const alignClass = column.align === 'right' ? 'text-right' : 'text-left';
              const paddingClass = isEdge ? 'px-5 py-3.5' : 'px-4 py-3.5';
              return (
                <th
                  key={column.key}
                  className={`${paddingClass} ${alignClass} ${column.headerClassName ?? ''}`.trim()}
                >
                  {column.header}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-hairline divide-y">
          {rows.map((row) => (
            <tr
              key={getRowKey(row)}
              onClick={
                onRowClick
                  ? () => {
                      onRowClick(row);
                    }
                  : undefined
              }
              className={`hover:bg-surface-elevated/50 ${onRowClick ? 'cursor-pointer' : ''}`}
            >
              {columns.map((column, index) => {
                const isEdge = index === 0 || index === columns.length - 1;
                const alignClass = column.align === 'right' ? 'text-right' : 'text-left';
                const paddingClass = isEdge ? 'px-5 py-4' : 'px-4 py-4';
                return (
                  <td
                    key={column.key}
                    className={`${paddingClass} ${alignClass} ${column.cellClassName ?? ''}`.trim()}
                  >
                    {column.render(row)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
