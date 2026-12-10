import { describe, expect, it } from 'vitest';

import { buildApplyResult } from '#features/admin-rules/model/apply-rules/build-apply-result';

describe('buildApplyResult', () => {
  it('maps categorized and uncategorized counts to the apply result', () => {
    expect(buildApplyResult(5, 10)).toEqual({ categorized: 5, total: 10 });
  });

  it('returns zero counts when nothing was categorized or remains uncategorized', () => {
    expect(buildApplyResult(0, 0)).toEqual({ categorized: 0, total: 0 });
  });
});
