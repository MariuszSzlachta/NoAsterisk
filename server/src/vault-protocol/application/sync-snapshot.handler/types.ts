import type { SyncSnapshotRepository } from '@vault-protocol/domain/ports/sync-snapshot';
import type { syncSnapshotSchema } from '@vault-protocol/application/sync-snapshot-contract';
import type { z } from 'zod';

export type SyncSnapshotDto = z.infer<typeof syncSnapshotSchema>;
export type SyncSnapshotReadResult =
  | {
      readonly status: 'available';
      readonly snapshot: Awaited<
        ReturnType<SyncSnapshotRepository['findLatest']>
      > extends infer T
        ? Exclude<T, undefined>
        : never;
    }
  | { readonly status: 'empty' };
