import { describe, expect, it } from 'vitest';

import type { WizardStep } from '#features/csv-import/model/transformation/types/wizard-step';
import { nextWizardStep } from '#features/csv-import/store/useImportWizardStore/next-wizard-step';

const transitions: ReadonlyArray<readonly [WizardStep, WizardStep]> = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
];

describe('nextWizardStep', () => {
  it.each(transitions)('advances step %d to %d', (current, expected) => {
    expect(nextWizardStep(current)).toBe(expected);
  });

  it('does not advance past step 4', () => {
    expect(nextWizardStep(4)).toBe(4);
  });
});
