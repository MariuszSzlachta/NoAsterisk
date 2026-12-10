import type { WizardStep } from '#features/csv-import/model/types';

export const prevWizardStep = (current: WizardStep): WizardStep => {
  switch (current) {
    case 0: {
      return 0;
    }
    case 1: {
      return 0;
    }
    case 2: {
      return 1;
    }
    case 3: {
      return 2;
    }
    case 4: {
      return 3;
    }
  }
};
