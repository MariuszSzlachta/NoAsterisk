import { describe, expect, it } from 'vitest';

import { isStrictRule } from '#features/user-settings/model/vault-payload/is-vault-payload/is-strict-rule';
import type { VaultRuleRecord } from '#features/user-settings/model/vault-payload/types';

const validRule: VaultRuleRecord = {
  id: 'rule-1',
  keyword: 'SHOP',
  matcherType: 'Contains',
  categoryId: 'category-1',
  priority: 1,
  createdAt: '2026-01-01T00:00:00.000Z',
};

describe('isStrictRule', () => {
  it('accepts a rule with the required fields', () => {
    expect(isStrictRule(validRule)).toBe(true);
  });

  it('rejects an unsupported matcher type', () => {
    const invalidRule: object = { ...validRule, matcherType: 'StartsWith' };

    expect(isStrictRule(invalidRule)).toBe(false);
  });

  it('rejects fields outside the rule contract', () => {
    const ruleWithExtraField: object = {
      ...validRule,
      diagnosticLabel: 'not part of the rule contract',
    };

    expect(isStrictRule(ruleWithExtraField)).toBe(false);
  });
});
