import { vaultOperationQueue } from '#model/vault/lib/vault-operation-queue/vault-operation-queue';
import { describe, expect, it, vi } from 'vitest';

describe('vaultOperationQueue', () => {
  it('serializes vault operations and remains usable after rejection', async () => {
    const recordEvent = vi.fn<(event: string) => void>();
    const releaseFirst = vi.fn<() => void>();
    const firstGate = new Promise<void>((resolve) => {
      releaseFirst.mockImplementation(resolve);
    });
    const first = vaultOperationQueue(async () => {
      recordEvent('first');
      await firstGate;
    });
    const second = vaultOperationQueue(() => {
      recordEvent('second');
      return Promise.reject(new Error('expected failure'));
    });

    await Promise.resolve();
    expect(recordEvent.mock.calls.map(([event]) => event)).toEqual(['first']);
    releaseFirst();
    await first;
    await expect(second).rejects.toThrow('expected failure');
    await expect(
      vaultOperationQueue(() => Promise.resolve('recovered')),
    ).resolves.toBe('recovered');
  });
});
