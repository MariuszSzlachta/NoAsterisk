import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import type { ParsedCsvData } from '#features/csv-import/model/types';
import { useImportWizardStore } from '#features/csv-import/store/useImportWizardStore';
import { useFileInfoSection } from '#features/csv-import/ui/FileInfoSection/useFileInfoSection/useFileInfoSection';

const parsedData: ParsedCsvData = {
  headers: ['Date', 'Description', 'Amount'],
  rows: [],
  fileName: 'synthetic-statement.csv',
  encoding: 'UTF-8',
  separator: ',',
  rowCount: 0,
};

describe('useFileInfoSection', () => {
  beforeEach(() => {
    useImportWizardStore.getState().reset();
  });

  it('derives file metadata and clears the import state on reset', () => {
    useImportWizardStore
      .getState()
      .setFile(new File([], 'synthetic-statement.csv'));
    useImportWizardStore.getState().setParsedData(parsedData);

    const { result } = renderHook(useFileInfoSection);

    expect(result.current.fileName).toBe('synthetic-statement.csv');
    expect(result.current.fileSize).toBe('0 B');
    expect(result.current.rowCount).toBe(0);
    expect(result.current.encoding).toBe('UTF-8');
    expect(result.current.separator).toBe('Przecinek ( , )');

    act(() => {
      result.current.handleReset();
    });

    expect(useImportWizardStore.getState().file).toBeUndefined();
    expect(useImportWizardStore.getState().parsedData).toBeUndefined();
  });
});
