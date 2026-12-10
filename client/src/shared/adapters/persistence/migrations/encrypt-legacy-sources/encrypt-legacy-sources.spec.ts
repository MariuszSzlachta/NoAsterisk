import { describe, expect, it } from 'vitest';

import { decryptRecord } from '#shared/adapters/persistence/crypto';
import { encryptLegacySources } from '#shared/adapters/persistence/migrations/encrypt-legacy-sources';
import type { ValidatedLegacySource } from '#shared/adapters/persistence/migrations/legacy-types';
import { isCategoryInfo } from '#shared/adapters/persistence/migrations/legacy-validators/is-category-info';

describe('encryptLegacySources', () => {
  it('encrypts each validated record under its source collection and id', async () => {
    const key = await crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      true,
      ['encrypt', 'decrypt'],
    );
    const records = [
      { id: 'food', label: 'Jedzenie', color: 'green' },
      { id: 'home', label: 'Dom', color: 'blue' },
    ];
    const sources: ReadonlyArray<ValidatedLegacySource> = [
      {
        source: {
          key: 'legacy-categories',
          collection: 'categories',
          stateField: 'categories',
          validator: isCategoryInfo,
        },
        records,
      },
    ];

    const [encrypted] = await encryptLegacySources(sources, key);

    if (encrypted === undefined) {
      throw new Error('Expected one encrypted legacy source');
    }

    const [firstEnvelope, secondEnvelope] = encrypted.envelopes;

    if (firstEnvelope === undefined || secondEnvelope === undefined) {
      throw new Error('Expected an envelope for each legacy category');
    }

    expect(encrypted.envelopes).toHaveLength(records.length);
    await expect(
      decryptRecord(firstEnvelope, 'categories', key, isCategoryInfo),
    ).resolves.toEqual(records[0]);
    await expect(
      decryptRecord(secondEnvelope, 'categories', key, isCategoryInfo),
    ).resolves.toEqual(records[1]);
    expect(encrypted.envelopes.map(({ id }) => id)).toEqual(['food', 'home']);
  });
});
