import { render, screen } from '@testing-library/react';
import type { RuleRecord } from '#model/rules';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ImportPage } from '#pages/ImportPage';

const mocks = vi.hoisted(() => ({
  resetWizard: vi.fn<() => void>(),
  useImportWizard: vi.fn<() => { readonly step: number }>(),
  useRulesStore:
    vi.fn<
      (
        selector: (state: {
          readonly rules: ReadonlyArray<RuleRecord>;
        }) => ReadonlyArray<RuleRecord>,
      ) => ReadonlyArray<RuleRecord>
    >(),
  ImportConfirmStep:
    vi.fn<
      (props: {
        readonly rules: ReadonlyArray<RuleRecord>;
      }) => React.JSX.Element
    >(),
}));

const RULES: ReadonlyArray<RuleRecord> = [
  {
    id: 'rule-1',
    keyword: 'market',
    matcherType: 'Contains',
    categoryId: 'food',
    priority: 1,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
];

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('#features/admin-rules', () => ({
  useRulesStore: mocks.useRulesStore,
}));

vi.mock('#features/csv-import', () => ({
  AnonymizationStep: (): React.JSX.Element => <div />,
  ColumnMappingStep: (): React.JSX.Element => <div />,
  ImportConfirmStep: mocks.ImportConfirmStep,
  ImportPreviewGrid: (): React.JSX.Element => <div />,
  UploadStepCard: (): React.JSX.Element => <div />,
  useImportWizard: mocks.useImportWizard,
  useImportWizardStore: {
    getState: () => ({ reset: mocks.resetWizard }),
  },
}));

interface StepperProps {
  readonly currentStep: number;
  readonly steps: ReadonlyArray<{ readonly label: string }>;
}

vi.mock('#shared/ui/Stepper', () => ({
  Stepper: ({ currentStep, steps }: StepperProps): React.JSX.Element => (
    <ol data-current-step={currentStep}>
      {steps.map(({ label }) => (
        <li key={label}>{label}</li>
      ))}
    </ol>
  ),
}));

describe('ImportPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.useImportWizard.mockReturnValue({ step: 4 });
    mocks.useRulesStore.mockImplementation((select) =>
      select({ rules: RULES }),
    );
    mocks.ImportConfirmStep.mockImplementation(({ rules }) => (
      <output data-testid="import-rule-count">{rules.length}</output>
    ));
  });

  it('passes the current rules into import confirmation and clears the wizard on exit', () => {
    const { unmount } = render(<ImportPage />);

    expect(
      screen.getByRole('listitem', { name: 'import.steps.import' }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('import-rule-count')).toHaveTextContent('1');

    unmount();

    expect(mocks.resetWizard).toHaveBeenCalledOnce();
  });
});
