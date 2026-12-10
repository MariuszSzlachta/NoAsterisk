import type { WizardStep } from '#features/csv-import/model/types';

export const nextWizardStep = (current: WizardStep): WizardStep => {
  switch (current) {
    case 0: {
      return 1;
    }
    case 1: {
      return 2;
    }
    case 2: {
      return 3;
    }
    case 3: {
      return 4;
    }
    case 4: {
      return 4;
    }
  }
};
