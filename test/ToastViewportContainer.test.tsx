import { act, fireEvent, render, screen } from '@testing-library/react';
import type { ReactElement } from 'react';

import { TOAST_CONFIG, TOAST_COPY } from '@/constants/toast';
import { ToastProvider } from '@/context/ToastContext';
import { useToast } from '@/hooks/useToast';

function ToastTrigger(): ReactElement {
  const { showSuccess, showError } = useToast();

  return (
    <div>
      <button
        type="button"
        onClick={() => {
          showSuccess('Saved successfully');
        }}
      >
        Show Success
      </button>
      <button
        type="button"
        onClick={() => {
          showError('Something went wrong');
        }}
      >
        Show Error
      </button>
    </div>
  );
}

describe('ToastProvider and ToastViewportContainer', () => {
  beforeAll(() => {
    if (typeof globalThis.PointerEvent === 'undefined') {
      Object.defineProperty(globalThis, 'PointerEvent', {
        value: MouseEvent,
        configurable: true,
      });
    }
  });

  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders success and error toasts in top-right viewport and dismisses via button, swipe, and timer', () => {
    render(
      <ToastProvider>
        <ToastTrigger />
      </ToastProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Show Success' }));
    const region = screen.getByRole('region', { name: TOAST_COPY.regionAriaLabel });
    expect(region.className).toContain('top-4');
    expect(region.className).toContain('right-4');

    const successToast = screen.getByRole('status');
    expect(successToast.textContent).toContain('Saved successfully');
    expect(successToast.className).toContain('bg-canvas');

    fireEvent.click(screen.getByRole('button', { name: TOAST_COPY.dismissAriaLabel }));
    expect(screen.queryByText('Saved successfully')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Show Error' }));
    const errorToast = screen.getByRole('alert');
    expect(errorToast.textContent).toContain('Something went wrong');

    // Pointer move/up without active drag session are ignored
    fireEvent.pointerMove(errorToast, { pointerId: 1, clientX: 150 });
    fireEvent.pointerUp(errorToast, { pointerId: 1, clientX: 150 });
    expect(screen.getByText('Something went wrong')).toBeDefined();

    // Swipe horizontally past threshold to dismiss (with setPointerCapture)
    Object.defineProperty(errorToast, 'setPointerCapture', {
      value: jest.fn(),
      configurable: true,
    });
    const nanEvent = (type: string): Event => {
      const ev = new Event(type, { bubbles: true });
      Object.defineProperty(ev, 'clientX', { value: Number.NaN });
      return ev;
    };
    fireEvent(errorToast, nanEvent('pointerdown'));
    fireEvent(errorToast, nanEvent('pointermove'));
    fireEvent(errorToast, nanEvent('pointerup'));
    expect(screen.getByText('Something went wrong')).toBeDefined();

    fireEvent.pointerDown(errorToast, { pointerId: 1, clientX: 100 });
    fireEvent.pointerUp(errorToast, { pointerId: 1, clientX: 100 });
    expect(screen.getByText('Something went wrong')).toBeDefined();

    fireEvent.pointerDown(errorToast, { pointerId: 1, clientX: 100 });
    fireEvent.pointerMove(errorToast, { pointerId: 1, clientX: 200 });
    fireEvent.pointerUp(errorToast, { pointerId: 1, clientX: 200 });
    expect(screen.queryByText('Something went wrong')).toBeNull();

    // Auto-dismiss after default duration
    fireEvent.click(screen.getByRole('button', { name: 'Show Success' }));
    expect(screen.getByText('Saved successfully')).toBeDefined();
    act(() => {
      jest.advanceTimersByTime(TOAST_CONFIG.defaultDurationMs + 50);
    });
    expect(screen.queryByText('Saved successfully')).toBeNull();
  });
});
