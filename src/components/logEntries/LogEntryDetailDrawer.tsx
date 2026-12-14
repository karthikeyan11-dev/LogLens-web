import { X } from 'lucide-react';
import type { ReactElement } from 'react';

import type { LogEntry } from '@/api/sdk';
import { AppButton } from '@/components/common/AppButton';
import { StatusBadge } from '@/components/common/StatusBadge';
import { LOG_ENTRIES_COPY } from '@/constants/logs';
import { formatDateTime } from '@/utils/formatters';

export type LogEntryDetailDrawerProps = {
  readonly entry: LogEntry;
  readonly onClose: () => void;
};

export function LogEntryDetailDrawer({ entry, onClose }: LogEntryDetailDrawerProps): ReactElement {
  const lineRange =
    entry.endLineNumber > entry.lineNumber
      ? `${String(entry.lineNumber)} – ${String(entry.endLineNumber)}`
      : String(entry.lineNumber);

  return (
    <div className="bg-canvas/75 fixed inset-0 z-50 flex justify-end">
      <section
        role="dialog"
        aria-modal="true"
        className="bg-surface border-hairline flex h-full w-full max-w-xl flex-col border-l"
      >
        <div className="border-hairline flex items-center justify-between border-b px-6 py-4">
          <h2 className="text-ink text-base font-bold">{LOG_ENTRIES_COPY.drawer.title}</h2>
          <AppButton
            variant="icon"
            ariaLabel={LOG_ENTRIES_COPY.drawer.closeAria}
            onClick={onClose}
            className="text-ink-subtle hover:text-ink p-1"
          >
            <X className="h-4 w-4" />
          </AppButton>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-6 text-xs">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-ink-subtle text-[11px] font-semibold uppercase">
                {LOG_ENTRIES_COPY.drawer.lineRange}
              </p>
              <p className="text-ink font-code mt-1 tabular-nums">{lineRange}</p>
            </div>
            <div>
              <p className="text-ink-subtle text-[11px] font-semibold uppercase">
                {LOG_ENTRIES_COPY.drawer.severity}
              </p>
              <div className="mt-1">
                {entry.severity ? (
                  <StatusBadge value={entry.severity} />
                ) : (
                  <span className="text-ink-subtle">{LOG_ENTRIES_COPY.drawer.notAvailable}</span>
                )}
              </div>
            </div>
            <div>
              <p className="text-ink-subtle text-[11px] font-semibold uppercase">
                {LOG_ENTRIES_COPY.drawer.timestamp}
              </p>
              <p className="text-ink mt-1 tabular-nums">{formatDateTime(entry.timestamp)}</p>
            </div>
            <div>
              <p className="text-ink-subtle text-[11px] font-semibold uppercase">
                {LOG_ENTRIES_COPY.drawer.logger}
              </p>
              <p className="text-ink font-code mt-1">
                {entry.logger ?? LOG_ENTRIES_COPY.drawer.notAvailable}
              </p>
            </div>
            <div>
              <p className="text-ink-subtle text-[11px] font-semibold uppercase">
                {LOG_ENTRIES_COPY.drawer.thread}
              </p>
              <p className="text-ink font-code mt-1">
                {entry.thread ?? LOG_ENTRIES_COPY.drawer.notAvailable}
              </p>
            </div>
            <div>
              <p className="text-ink-subtle text-[11px] font-semibold uppercase">
                {LOG_ENTRIES_COPY.drawer.fingerprint}
              </p>
              <p className="text-ink font-code mt-1 truncate">
                {entry.fingerprint ?? LOG_ENTRIES_COPY.drawer.notAvailable}
              </p>
            </div>
          </div>

          {entry.parseErrorReason ? (
            <div className="border-badge-danger/30 bg-badge-danger-surface rounded-lg border p-3">
              <p className="text-badge-danger text-[11px] font-semibold uppercase">
                {LOG_ENTRIES_COPY.drawer.parseErrorReason}
              </p>
              <p className="text-ink mt-1">{entry.parseErrorReason}</p>
            </div>
          ) : null}

          {entry.normalizedMessage ? (
            <div>
              <p className="text-ink-subtle text-[11px] font-semibold uppercase">
                {LOG_ENTRIES_COPY.drawer.normalizedMessage}
              </p>
              <p className="bg-surface-elevated border-hairline text-ink-muted font-code mt-1.5 rounded-lg border p-3 break-words">
                {entry.normalizedMessage}
              </p>
            </div>
          ) : null}

          <div>
            <p className="text-ink-subtle text-[11px] font-semibold uppercase">
              {LOG_ENTRIES_COPY.drawer.rawContent}
            </p>
            <pre className="bg-surface-elevated border-hairline text-ink font-code mt-1.5 overflow-x-auto rounded-lg border p-3 leading-relaxed whitespace-pre-wrap">
              {entry.rawContent}
            </pre>
          </div>
        </div>
      </section>
    </div>
  );
}
