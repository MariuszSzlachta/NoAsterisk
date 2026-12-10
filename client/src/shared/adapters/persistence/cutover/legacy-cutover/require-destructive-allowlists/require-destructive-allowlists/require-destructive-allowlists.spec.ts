import { describe, expect, it } from 'vitest';

import { requireDestructiveAllowlists } from '#shared/adapters/persistence/cutover/legacy-cutover/require-destructive-allowlists';

describe('requireDestructiveAllowlists', () => {
  it('requires both explicit allowlists before destructive cutover', () => {
    expect(() => {
      requireDestructiveAllowlists({});
    }).toThrow(
      'Legacy cutover requires explicit database and storage allowlists',
    );
  });

  it('allows dry runs without destructive allowlists', () => {
    expect(() => {
      requireDestructiveAllowlists({ dryRun: true });
    }).not.toThrow();
  });
});
