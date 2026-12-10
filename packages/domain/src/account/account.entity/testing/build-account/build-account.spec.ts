import { describe, it, expect } from 'vitest';
import { buildAccount } from '#domain/account/account.entity/testing/build-account';
import type { AccountFixtureFields } from '#domain/account/account.entity/testing/build-account';
describe('buildAccount', () => {
  it('builds a valid isolated aggregate with deterministic defaults', () => {
    const first = buildAccount();
    const second = buildAccount();
    expect(first.workspaceId).toBe('ws-001');
    expect(first).not.toBe(second);
  });
  it('preserves every explicit override, including zero balances and empty selections', () => {
    const fields: AccountFixtureFields = {
      id: 'account-2',
      workspaceId: 'workspace-2',
      name: 'Override',
      type: 'cash',
      currency: 'EUR',
      initialBalance: 0,
      createdAt: new Date('2026-12-02'),
      isArchived: true,
    };
    expect(buildAccount(fields)).toMatchObject(fields);
  });
});
