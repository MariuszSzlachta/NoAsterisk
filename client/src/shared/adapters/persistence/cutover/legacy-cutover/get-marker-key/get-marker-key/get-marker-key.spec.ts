import { describe, expect, it } from 'vitest';

import { getMarkerKey } from '#shared/adapters/persistence/cutover/legacy-cutover/get-marker-key';

describe('getMarkerKey', () => {
  it('prefixes a cutover scope with the established marker key', () => {
    expect(getMarkerKey('workspace-a')).toBe(
      'budgetflow-v2-cutover-marker:workspace-a',
    );
  });
});
