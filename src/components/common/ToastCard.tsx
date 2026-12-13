import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import type { PointerEvent as ReactPointerEvent, ReactElement } from 'react';

import { TOAST_CONFIG, TOAST_COPY } from '@/constants/toast';
import type { ToastItem } from '@/types/toast';

export type ToastCardProps = {
  readonly toast: ToastItem;
  readonly dragOffsetX: number;
  readonly isDragging: boolean;
  readonly onPointerDown: (id: string, event: ReactPointerEvent<HTMLDivElement>) => void;
  readonly onPointerMove: (id: string, event: ReactPointerEvent<HTMLDivElement>) => void;
  readonly onPointerUp: (id: string, event: ReactPointerEvent<HTMLDivElement>) => void;
  readonly onPointerCancel: (id: string) => void;
  readonly onDismiss: (id: string) => void;
};

export function ToastCard({
  toast,
  dragOffsetX,
  isDragging,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onDismiss,
}: ToastCardProps): ReactElement {
  const isSuccess = toast.variant === 'success';
  const borderClass = isSuccess ? 'border-success/40' : 'border-danger/40';
  const textClass = isSuccess ? 'text-success' : 'text-danger';
  const opacity = Math.max(
    0.25,
    1 - Math.abs(dragOffsetX) / (TOAST_CONFIG.swipeDismissThresholdPx * 2),
  );

  return (
    <div
      role={isSuccess ? 'status' : 'alert'}
      aria-live={isSuccess ? 'polite' : 'assertive'}
      onPointerDown={(event) => {
        onPointerDown(toast.id, event);
      }}
      onPointerMove={(event) => {
        onPointerMove(toast.id, event);
      }}
      onPointerUp={(event) => {
        onPointerUp(toast.id, event);
      }}
      onPointerCancel={() => {
        onPointerCancel(toast.id);
      }}
      style={{
        transform: `translateX(${dragOffsetX}px)`,
        opacity,
        transition: isDragging ? 'none' : 'transform 180ms ease-out, opacity 180ms ease-out',
      }}
      className={`font-body bg-canvas pointer-events-auto flex w-full cursor-grab items-start gap-3 rounded-lg border px-4 py-3.5 shadow-xl select-none active:cursor-grabbing ${borderClass}`}
    >
      <span className={`mt-0.5 shrink-0 ${textClass}`} aria-hidden="true">
        {isSuccess ? <CheckCircle2 className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
      </span>
      <p className={`flex-1 text-sm leading-relaxed font-medium ${textClass}`}>{toast.message}</p>
      <button
        type="button"
        aria-label={TOAST_COPY.dismissAriaLabel}
        onPointerDown={(event) => {
          event.stopPropagation();
        }}
        onClick={() => {
          onDismiss(toast.id);
        }}
        className="text-ink-muted hover:text-ink -mr-1 shrink-0 cursor-pointer rounded p-1 transition-colors"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
