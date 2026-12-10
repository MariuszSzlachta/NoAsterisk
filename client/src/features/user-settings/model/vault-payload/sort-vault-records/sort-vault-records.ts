export const sortVaultRecords = <
  TRecord extends { readonly id: string } | { readonly batchId: string },
>(
  records: ReadonlyArray<TRecord>,
): ReadonlyArray<TRecord> =>
  [...records].toSorted((left, right) => {
    const leftKey = 'id' in left ? left.id : left.batchId;
    const rightKey = 'id' in right ? right.id : right.batchId;
    if (leftKey < rightKey) {
      return -1;
    }

    if (leftKey > rightKey) {
      return 1;
    }

    return 0;
  });
