import { useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { WIZARD_STEP_KEYS } from '#pages/ImportPage/wizard-step-keys';
import { useRulesStore } from '#features/admin-rules';
import {
  AnonymizationStep,
  ColumnMappingStep,
  ImportConfirmStep,
  ImportPreviewGrid,
  UploadStepCard,
  useImportWizard,
  useImportWizardStore,
} from '#features/csv-import';
import { useTransactionsStore } from '#features/transactions';
import { Stepper } from '#shared/ui/Stepper';

// ─── Page ────────────────────────────────────────────────────────

export const ImportPage = (): React.JSX.Element => {
  const { t } = useTranslation();
  const { step } = useImportWizard();
  const rules = useRulesStore((state) => state.rules);
  const addTransactions = useTransactionsStore(
    (state) => state.addTransactions,
  );

  // Security: clear PII from memory on route departure
  useEffect(
    () => () => {
      useImportWizardStore.getState().reset();
    },
    [],
  );

  const wizardSteps = useMemo(
    () => WIZARD_STEP_KEYS.map((key) => ({ label: t(key) })),
    [t],
  );

  return (
    <div className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6">
      <div className="rounded-xl border border-border bg-surface px-6 py-4">
        <Stepper steps={wizardSteps} currentStep={step} />
      </div>

      {step === 0 && <UploadStepCard />}

      {step === 1 && <ColumnMappingStep />}

      {step === 2 && <AnonymizationStep />}

      {step === 3 && <ImportPreviewGrid />}

      {step === 4 && (
        <ImportConfirmStep rules={rules} addTransactions={addTransactions} />
      )}
    </div>
  );
};
