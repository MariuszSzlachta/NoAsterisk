import { createElement, type ReactElement } from 'react';
import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useInfiniteScroll } from '#shared/hooks/useInfiniteScroll';

const observe = vi.fn<(target: Element) => void>();
const disconnect = vi.fn<() => void>();
const observerCallbacks =
  vi.fn<(callback: IntersectionObserverCallback) => void>();

interface InfiniteScrollProbeProps {
  readonly hasMore: boolean;
  readonly onLoadMore: () => void;
  readonly rootMargin: string;
}

const InfiniteScrollProbe = ({
  hasMore,
  onLoadMore,
  rootMargin,
}: InfiniteScrollProbeProps): ReactElement => {
  const sentinel = useInfiniteScroll({ hasMore, onLoadMore, rootMargin });
  return createElement('div', { ref: sentinel });
};

beforeEach(() => {
  vi.clearAllMocks();
  class MockIntersectionObserver {
    readonly observe = observe;
    readonly disconnect = disconnect;

    constructor(nextCallback: IntersectionObserverCallback) {
      observerCallbacks(nextCallback);
    }
  }
  vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
});

describe('useInfiniteScroll', () => {
  it('loads more when the sentinel intersects', () => {
    const onLoadMore = vi.fn<() => void>();
    const { rerender } = render(
      createElement(InfiniteScrollProbe, {
        hasMore: true,
        onLoadMore,
        rootMargin: '0px 0px 160px',
      }),
    );
    rerender(
      createElement(InfiniteScrollProbe, {
        hasMore: true,
        onLoadMore,
        rootMargin: '0px 0px 161px',
      }),
    );

    const callback = observerCallbacks.mock.lastCall?.[0];
    expect(callback).toBeDefined();
    callback?.([createIntersectingEntry()], new IntersectionObserver(() => {}));

    expect(observe).toHaveBeenCalled();
    expect(onLoadMore).toHaveBeenCalledOnce();
  });

  it('does not observe or load when there are no more items', () => {
    const onLoadMore = vi.fn<() => void>();
    render(
      createElement(InfiniteScrollProbe, {
        hasMore: false,
        onLoadMore,
        rootMargin: '0px 0px 160px',
      }),
    );

    expect(observerCallbacks).not.toHaveBeenCalled();
    expect(observe).not.toHaveBeenCalled();
    expect(onLoadMore).not.toHaveBeenCalled();
  });

  it('disconnects the observer on unmount', () => {
    const { unmount } = render(
      createElement(InfiniteScrollProbe, {
        hasMore: true,
        onLoadMore: vi.fn<() => void>(),
        rootMargin: '0px 0px 160px',
      }),
    );
    unmount();

    expect(disconnect).toHaveBeenCalled();
  });
});

const createIntersectingEntry = (): IntersectionObserverEntry => ({
  boundingClientRect: new DOMRect(),
  intersectionRatio: 1,
  intersectionRect: new DOMRect(),
  isIntersecting: true,
  rootBounds: null,
  target: document.createElement('div'),
  time: 0,
});
