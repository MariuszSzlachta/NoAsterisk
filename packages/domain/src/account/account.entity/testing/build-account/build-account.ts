import { Account } from '#domain/account/account.entity';
import type { AccountFixtureFields } from '#domain/account/account.entity/testing/build-account';
export const buildAccount = (
  overrides?: Partial<AccountFixtureFields>,
): Account => {
  const validProps: AccountFixtureFields = {
    id: 'acc-001',
    workspaceId: 'ws-001',
    name: 'mBank Główne',
    type: 'operational',
    currency: 'PLN',
    initialBalance: 1000,
    createdAt: new Date('2026-01-01'),
    isArchived: false,
  };
  return new Account(
    overrides?.id ?? validProps.id,
    overrides?.workspaceId ?? validProps.workspaceId,
    overrides?.name ?? validProps.name,
    overrides?.type ?? validProps.type,
    overrides?.currency ?? validProps.currency,
    overrides?.initialBalance ?? validProps.initialBalance,
    overrides?.createdAt ?? validProps.createdAt,
    overrides?.isArchived ?? validProps.isArchived,
  );
};
