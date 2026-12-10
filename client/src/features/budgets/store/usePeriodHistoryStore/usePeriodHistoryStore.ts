import { create } from 'zustand';

import { isDuplicateClosure } from '#features/budgets/model/is-duplicate-closure';
import type { PeriodHistoryRecord } from '#features/budgets/model/types/period-history-record';
import { periodHistoryRepository } from '#features/budgets/store/usePeriodHistoryStore/period-history-repository';
import { persistInBackground } from '#shared/adapters/persistence/persist-in-background';

interface PeriodHistoryState {
  readonly history: ReadonlyArray<PeriodHistoryRecord>;
  readonly addClosedPeriod: (record: PeriodHistoryRecord) => boolean;
}

export const usePeriodHistoryStore = create<PeriodHistoryState>()(
  (set, get) => ({
    history: [],

    addClosedPeriod: (record) => {
      const currentHistory = get().history;
      if (isDuplicateClosure(record, currentHistory)) {
        return false;
      }

      set({ history: [...currentHistory, record] });
      persistInBackground(periodHistoryRepository.put(record));
      return true;
    },
  }),
);
