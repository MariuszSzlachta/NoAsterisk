import { describe, expect, it } from 'vitest';

import { readSyncMetadata } from '#shared/adapters/persistence/sync-metadata/read-metadata';

describe('readSyncMetadata', () => {
  it('hydrates only consistent persisted synchronization fields', () => {
    localStorage.setItem(
      'budget-sync-metadata:read-unit',
      JSON.stringify({
        observedRevision: 8,
        lastSuccessfulSyncRevision: 7,
        lastSuccessfulSyncAt: '2026-09-10T12:00:00.000Z',
        highWaterEnvelopeHash: 'hash-8',
        isDirty: true,
        mutationVersion: 3,
      }),
    );

    expect(readSyncMetadata('read-unit')).toEqual({
      observedRevision: 8,
      lastSuccessfulSyncRevision: 7,
      lastSuccessfulSyncAt: '2026-09-10T12:00:00.000Z',
      highWaterEnvelopeHash: 'hash-8',
      isDirty: true,
      mutationVersion: 3,
    });
  });
});
