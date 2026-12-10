import { describe, expect, it, vi } from 'vitest';

import { createAsyncQueue } from '#shared/lib/create-async-queue';

describe('createAsyncQueue', () => {
  it('should serialize operations when the first one is still pending', async () => {
    const queue = createAsyncQueue();
    const release = vi.fn<() => void>();
    const waiting = new Promise<void>((resolve) => {
      release.mockImplementation(() => {
        resolve();
      });
    });
    const firstOperation = vi.fn<() => Promise<void>>(() => waiting);
    const secondOperation = vi.fn<() => Promise<string>>(() =>
      Promise.resolve('result'),
    );
    const first = queue(firstOperation);
    const second = queue(secondOperation);
    await Promise.resolve();
    expect(firstOperation).toHaveBeenCalledOnce();
    expect(secondOperation).not.toHaveBeenCalled();
    release();
    await first;
    await expect(second).resolves.toBe('result');
    expect(secondOperation).toHaveBeenCalledOnce();
  });

  it('should continue processing when an operation rejects', async () => {
    const queue = createAsyncQueue();
    await expect(
      queue(() => Promise.reject(new Error('failed'))),
    ).rejects.toThrow('failed');
    await expect(queue(() => Promise.resolve('recovered'))).resolves.toBe(
      'recovered',
    );
  });
});
