export type LegacyStorageReadResult =
  | { readonly status: 'read'; readonly value: string | null }
  | { readonly status: 'unavailable' };
