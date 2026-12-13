import type { PointerEvent as ReactPointerEvent, ReactElement } from 'react';

import { ToastCard } from '@/components/common/ToastCard';
import { TOAST_COPY } from '@/constants/toast';
import type { ToastItem } from '@/types/toast';

export type ToastViewportProps = {
  readonly toasts: readonly ToastItem[];
  readonly dragOffsets: Readonly<Record<string, number>>;
  readonly draggingId: string | null;
  readonly onPointerDown: (id: string, event: ReactPointerEvent<HTMLDivElement>) => void;
  readonly onPointerMove: (id: string, event: ReactPointerEvent<HTMLDivElement>) => void;
  readonly onPointerUp: (id: string, event: ReactPointerEvent<HTMLDivElement>) => void;
  readonly onPointerCancel: (id: string) => void;
  readonly onDismiss: (id: string) => void;
};

export function ToastViewport({
  toasts,
  dragOffsets,
  draggingId,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onDismiss,
}: ToastViewportProps): ReactElement | null {
  if (toasts.length === 0) {
    return null;
  }

  return (
    <section
      aria-label={TOAST_COPY.regionAriaLabel}
      className="pointer-events-none fixed top-4 right-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3"
    >
      {toasts.map((toast) => (
        <ToastCard
          key={toast.id}
          toast={toast}
          dragOffsetX={dragOffsets[toast.id] ?? 0}
          isDragging={draggingId === toast.id}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerCancel}
          onDismiss={onDismiss}
        />
      ))}
    </section>
  );
}
