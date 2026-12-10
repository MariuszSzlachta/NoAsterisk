import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useSwipeBack } from '#app/routing/useSwipeBack';

const mockNavigate = vi.fn<(delta: number) => void>();

vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}));

const setTouchDevice = (matches: boolean): void => {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: vi.fn<(query: string) => Pick<MediaQueryList, 'matches' | 'media'>>(
      () => ({
        matches,
        media: '(pointer: coarse)',
      }),
    ),
  });
};

interface TouchPoint {
  readonly clientX: number;
  readonly clientY: number;
}

const touch = (clientX: number, clientY: number): TouchPoint => ({
  clientX,
  clientY,
});

const dispatchTouchEvent = (
  type: 'touchstart' | 'touchend',
  property: 'touches' | 'changedTouches',
  point: ReturnType<typeof touch>,
): void => {
  const event = new TouchEvent(type);
  Object.defineProperty(event, property, {
    configurable: true,
    value: [point],
  });
  window.dispatchEvent(event);
};

describe('useSwipeBack', () => {
  beforeEach(() => {
    mockNavigate.mockReset();
    vi.restoreAllMocks();
  });

  it('navigates back after a horizontal swipe from the left edge', () => {
    setTouchDevice(true);
    renderHook(() => {
      useSwipeBack();
    });

    act(() => {
      dispatchTouchEvent('touchstart', 'touches', touch(20, 200));
      dispatchTouchEvent('touchend', 'changedTouches', touch(120, 205));
    });

    expect(mockNavigate).toHaveBeenCalledWith(-1);
  });

  it('ignores swipes that do not start near the left edge', () => {
    setTouchDevice(true);
    renderHook(() => {
      useSwipeBack();
    });

    act(() => {
      dispatchTouchEvent('touchstart', 'touches', touch(80, 200));
      dispatchTouchEvent('touchend', 'changedTouches', touch(180, 200));
    });

    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('ignores short and mostly vertical swipes', () => {
    setTouchDevice(true);
    renderHook(() => {
      useSwipeBack();
    });

    act(() => {
      dispatchTouchEvent('touchstart', 'touches', touch(20, 200));
      dispatchTouchEvent('touchend', 'changedTouches', touch(70, 280));
    });

    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('does nothing on a non-touch device', () => {
    setTouchDevice(false);
    renderHook(() => {
      useSwipeBack();
    });

    act(() => {
      dispatchTouchEvent('touchstart', 'touches', touch(20, 200));
      dispatchTouchEvent('touchend', 'changedTouches', touch(120, 200));
    });

    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
