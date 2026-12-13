import {
  type PointerEvent as ReactPointerEvent,
  type ReactElement,
  useCallback,
  useRef,
  useState,
} from 'react';

import { ToastViewport } from '@/components/common/ToastViewport';
import { TOAST_CONFIG } from '@/constants/toast';
import { useToast } from '@/hooks/useToast';

type DragSession = {
  readonly id: string;
  readonly startX: number;
};

export function ToastViewportContainer(): ReactElement | null {
  const { toasts, dismissToast } = useToast();
  const [dragOffsets, setDragOffsets] = useState<Record<string, number>>({});
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const dragSessionRef = useRef<DragSession | null>(null);

  const clearDrag = useCallback((id: string) => {
    dragSessionRef.current = null;
    setDraggingId(null);
    setDragOffsets((prev) => {
      if (!(id in prev)) {
        return prev;
      }
      return Object.fromEntries(Object.entries(prev).filter(([key]) => key !== id));
    });
  }, []);

  const handlePointerDown = useCallback((id: string, event: ReactPointerEvent<HTMLDivElement>) => {
    const clientX = Number.isFinite(event.clientX) ? event.clientX : 0;
    dragSessionRef.current = { id, startX: clientX };
    setDraggingId(id);
    if (typeof event.currentTarget.setPointerCapture === 'function') {
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Ignore capture errors on synthetic test pointer events.
      }
    }
  }, []);

  const handlePointerMove = useCallback((id: string, event: ReactPointerEvent<HTMLDivElement>) => {
    const session = dragSessionRef.current;
    if (session?.id !== id) {
      return;
    }
    const clientX = Number.isFinite(event.clientX) ? event.clientX : session.startX;
    const deltaX = clientX - session.startX;
    setDragOffsets((prev) => ({ ...prev, [id]: deltaX }));
  }, []);

  const handlePointerUp = useCallback(
    (id: string, event: ReactPointerEvent<HTMLDivElement>) => {
      const session = dragSessionRef.current;
      if (session?.id !== id) {
        return;
      }
      const clientX = Number.isFinite(event.clientX) ? event.clientX : session.startX;
      const deltaX = clientX - session.startX;
      clearDrag(id);
      if (Math.abs(deltaX) >= TOAST_CONFIG.swipeDismissThresholdPx) {
        dismissToast(id);
      }
    },
    [clearDrag, dismissToast],
  );

  return (
    <ToastViewport
      toasts={toasts}
      dragOffsets={dragOffsets}
      draggingId={draggingId}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={clearDrag}
      onDismiss={dismissToast}
    />
  );
}
