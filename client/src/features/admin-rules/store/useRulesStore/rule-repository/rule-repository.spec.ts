import { isRuleRecord } from '#model/rules/is-rule-record';
import type { RuleRecord } from '#model/rules/rule-record';
import { describe, expect, it, vi } from 'vitest';

import { createRuleRepository } from '#features/admin-rules/store/useRulesStore/rule-repository';
import { createEncryptedPersistence } from '#shared/adapters/persistence/session';

describe('createRuleRepository', () => {
  it('creates a repository for validated rules keyed by rule id', () => {
    const persistence = createEncryptedPersistence();
    const repositoryFactory = vi.spyOn(persistence, 'repository');

    const repository = createRuleRepository(persistence);

    expect(repository).toBeDefined();
    expect(repositoryFactory).toHaveBeenCalledOnce();
    expect(repositoryFactory).toHaveBeenCalledWith(
      'rules',
      isRuleRecord,
      expect.any(Function),
    );

    const call = repositoryFactory.mock.calls[0];
    if (call === undefined) {
      throw new Error('Expected the rules repository factory to be called');
    }

    const [, validateRule, getRuleId] = call;
    const rule: RuleRecord = {
      id: 'rule-1',
      keyword: 'market',
      matcherType: 'Contains',
      categoryId: 'groceries',
      priority: 1,
      createdAt: '2026-01-01T00:00:00.000Z',
    };

    expect(validateRule(rule)).toBe(true);
    expect(getRuleId(rule)).toBe(rule.id);
    expect(validateRule({ ...rule, matcherType: 'invalid' })).toBe(false);
  });
});
