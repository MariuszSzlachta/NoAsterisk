import type { Account } from '#domain/account/account.entity';
export type AccountFixtureFields = Pick<
  Account,
  | 'id'
  | 'workspaceId'
  | 'name'
  | 'type'
  | 'currency'
  | 'initialBalance'
  | 'createdAt'
  | 'isArchived'
>;
