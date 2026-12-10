import { describe, expect, it } from 'vitest';

import type { WizardStep } from '#features/csv-import/model/transformation/types/wizard-step';
import { prevWizardStep } from '#features/csv-import/store/useImportWizardStore/prev-wizard-step';

const transitions: ReadonlyArray<readonly [WizardStep, WizardStep]> = [
  [4, 3],
  [3, 2],
  [2, 1],
  [1, 0],
];

describe('prevWizardStep', () => {
  it.each(transitions)('moves step %d back to %d', (current, expected) => {
    expect(prevWizardStep(current)).toBe(expected);
  });

  it('does not go below step 0', () => {
    expect(prevWizardStep(0)).toBe(0);
  });
});
