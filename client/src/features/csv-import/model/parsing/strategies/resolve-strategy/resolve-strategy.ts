import { anchorStrategy } from '#features/csv-import/model/parsing/strategies/anchor-strategy';
import { directStrategy } from '#features/csv-import/model/parsing/strategies/direct-strategy';
import { detectOverflowColumnIndex } from '#features/csv-import/model/parsing/strategies/helpers/detect-overflow-column-index';
import { hasAnchorPattern } from '#features/csv-import/model/parsing/strategies/helpers/has-anchor-pattern';
import { hasOverflowRows } from '#features/csv-import/model/parsing/strategies/helpers/has-overflow-rows';
import { overflowMergeStrategy } from '#features/csv-import/model/parsing/strategies/overflow-merge-strategy';
import { hasMonetaryTail } from '#features/csv-import/model/parsing/strategies/resolve-strategy/has-monetary-tail';
import type { ResolvedStrategy } from '#features/csv-import/model/parsing/types/resolved-strategy';

export const resolveStrategy = (
  headers: readonly string[],
  dataRows: readonly (readonly string[])[],
  separator: string,
): ResolvedStrategy => {
  const expectedColumnCount = headers.length;
  const hasOverflow = hasOverflowRows(
    dataRows,
    expectedColumnCount,
    dataRows.length,
  );
  const overflowColumnIndex = detectOverflowColumnIndex(headers);

  if (
    hasOverflow &&
    overflowColumnIndex !== undefined &&
    !hasMonetaryTail(headers)
  ) {
    return {
      strategy: overflowMergeStrategy,
      config: {
        expectedColumnCount,
        separator,
        overflowColumnIndex,
        fixedTailColumns: expectedColumnCount - overflowColumnIndex - 1,
      },
    };
  }

  if (hasAnchorPattern(dataRows)) {
    return {
      strategy: anchorStrategy,
      config: { expectedColumnCount, separator },
    };
  }

  if (!hasOverflow) {
    return {
      strategy: directStrategy,
      config: { expectedColumnCount, separator },
    };
  }

  if (overflowColumnIndex !== undefined) {
    return {
      strategy: overflowMergeStrategy,
      config: {
        expectedColumnCount,
        separator,
        overflowColumnIndex,
        fixedTailColumns: expectedColumnCount - overflowColumnIndex - 1,
      },
    };
  }

  return {
    strategy: directStrategy,
    config: { expectedColumnCount, separator },
  };
};
