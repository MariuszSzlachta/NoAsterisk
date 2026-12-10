import { describe, expect, it } from 'vitest';

import { buildPriorityMap } from '#features/csv-import/model/anonymization/pipeline/build-priority-map';
import type { PiiDetector } from '#features/csv-import/model/anonymization/types/pii-detector';

describe('buildPriorityMap', () => {
  it('maps each unique detector id to its priority', () => {
    const detectors: readonly PiiDetector[] = [
      { id: 'card', priority: 20, detect: () => [] },
      { id: 'email', priority: 10, detect: () => [] },
    ];

    expect(buildPriorityMap(detectors)).toEqual(
      new Map([
        ['card', 20],
        ['email', 10],
      ]),
    );
  });
});
