import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { AnonymizationEntry } from '#features/csv-import/model/anonymization/types/anonymization-entry';
import type { DictionarySet } from '#features/csv-import/model/anonymization/types/dictionary-set';
import { parseCsvFile } from '#features/csv-import/model/parsing/csv-parser/parse-csv-file';
import type { ParsedCsvData } from '#features/csv-import/model/parsing/types/parsed-csv-data';
import type { TransactionRow } from '#features/csv-import/model/transformation/types/transaction-row';
import type { ColumnMapping } from '#features/csv-import/model/types';
import { useImportWizardStore } from '#features/csv-import/store/useImportWizardStore';
import { useImportWizard } from '#features/csv-import/ui/hooks/useImportWizard/useImportWizard';
import { getArrayEntry } from '#shared/lib/get-array-entry';

// ─── Mocks ───────────────────────────────────────────────────────

const mockParseCsvFile = vi.fn<typeof parseCsvFile>();
const mockAutoDetectMapping =
  vi.fn<
    typeof import('#features/csv-import/model/column-mapping/auto-detect').autoDetectMapping
  >();
const mockTransformRows =
  vi.fn<
    typeof import('#features/csv-import/model/transformation/row-transformer').transformRows
  >();
const mockProcessRows =
  vi.fn<
    typeof import('#features/csv-import/model/anonymization/pipeline/process-rows/process-rows').processRows
  >();
const mockLoadAll =
  vi.fn<
    typeof import('#features/csv-import/api/dictionaryProvider').dictionaryProvider.loadAll
  >();
const mockDetectDuplicatesInBatch =
  vi.fn<
    typeof import('#features/csv-import/model/transformation/duplicate-detector/detect-duplicates-in-batch').detectDuplicatesInBatch
  >();

vi.mock('#features/csv-import/model/parsing/csv-parser/parse-csv-file', () => ({
  parseCsvFile: (
    ...args: Parameters<typeof parseCsvFile>
  ): ReturnType<typeof parseCsvFile> => mockParseCsvFile(...args),
}));

vi.mock('#features/csv-import/model/column-mapping/auto-detect', () => ({
  autoDetectMapping: (
    ...args: Parameters<
      typeof import('#features/csv-import/model/column-mapping/auto-detect').autoDetectMapping
    >
  ): ReturnType<
    typeof import('#features/csv-import/model/column-mapping/auto-detect').autoDetectMapping
  > => mockAutoDetectMapping(...args),
  hasRequiredFields: (mapping: ColumnMapping) =>
    'date' in mapping && 'title' in mapping && 'amount' in mapping,
}));

vi.mock('#features/csv-import/model/transformation/row-transformer', () => ({
  transformRows: (
    ...args: Parameters<
      typeof import('#features/csv-import/model/transformation/row-transformer').transformRows
    >
  ): ReturnType<
    typeof import('#features/csv-import/model/transformation/row-transformer').transformRows
  > => mockTransformRows(...args),
}));

vi.mock('#features/csv-import/model/anonymization/pipeline', () => ({
  processRows: (
    ...args: Parameters<
      typeof import('#features/csv-import/model/anonymization/pipeline/process-rows/process-rows').processRows
    >
  ): ReturnType<
    typeof import('#features/csv-import/model/anonymization/pipeline/process-rows/process-rows').processRows
  > => mockProcessRows(...args),
}));

vi.mock('#features/csv-import/api/dictionaryProvider', () => ({
  dictionaryProvider: {
    loadAll: (
      ...args: Parameters<
        typeof import('#features/csv-import/api/dictionaryProvider').dictionaryProvider.loadAll
      >
    ): ReturnType<
      typeof import('#features/csv-import/api/dictionaryProvider').dictionaryProvider.loadAll
    > => mockLoadAll(...args),
  },
}));

vi.mock(
  '#features/csv-import/model/transformation/duplicate-detector/detect-duplicates-in-batch',
  () => ({
    detectDuplicatesInBatch: (
      ...args: Parameters<
        typeof import('#features/csv-import/model/transformation/duplicate-detector/detect-duplicates-in-batch').detectDuplicatesInBatch
      >
    ): ReturnType<
      typeof import('#features/csv-import/model/transformation/duplicate-detector/detect-duplicates-in-batch').detectDuplicatesInBatch
    > => mockDetectDuplicatesInBatch(...args),
  }),
);

// ─── Tests ───────────────────────────────────────────────────────

describe('useImportWizard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useImportWizardStore.getState().reset();
  });

  describe('initial state', () => {
    it('starts at step 0', () => {
      const { result } = renderHook(() => useImportWizard());

      expect(result.current.step).toBe(0);
    });

    it('isFileLoaded is false when no file', () => {
      const { result } = renderHook(() => useImportWizard());

      expect(result.current.isFileLoaded).toBe(false);
    });

    it('hasRows is false when no rows', () => {
      const { result } = renderHook(() => useImportWizard());

      expect(result.current.hasRows).toBe(false);
    });

    it('isProcessing is false initially', () => {
      const { result } = renderHook(() => useImportWizard());

      expect(result.current.isProcessing).toBe(false);
    });
  });

  describe('handleFileSelect', () => {
    it('parses file and sets parsed data on success', async () => {
      const parsedData = {
        headers: ['date', 'title', 'amount'],
        rows: [{ date: '2026-01-01', title: 'Test', amount: '100' }],
        separator: ';',
        encoding: 'utf-8',
        fileName: 'test.csv',
        rowCount: 1,
      };
      mockParseCsvFile.mockResolvedValue(parsedData);
      mockAutoDetectMapping.mockReturnValue({
        date: 'date',
        title: 'title',
        amount: 'amount',
      });

      const { result } = renderHook(() => useImportWizard());

      await act(async () => {
        await result.current.handleFileSelect(new File(['test'], 'test.csv'));
      });

      expect(result.current.isFileLoaded).toBe(true);
      expect(result.current.isMappingComplete).toBe(true);
      expect(result.current.parseError).toBeUndefined();
    });

    it('sets parseError on failure', async () => {
      mockParseCsvFile.mockRejectedValue(new Error('Invalid CSV'));

      const { result } = renderHook(() => useImportWizard());

      await act(async () => {
        await result.current.handleFileSelect(new File(['bad'], 'bad.csv'));
      });

      expect(result.current.parseError).toBe('Invalid CSV');
      expect(result.current.isFileLoaded).toBe(false);
    });

    it('guards against double-click (isProcessing)', async () => {
      const resolvePromise = vi.fn<(value: ParsedCsvData) => void>();
      const slowPromise = new Promise<ParsedCsvData>((resolve) => {
        resolvePromise.mockImplementation(resolve);
      });
      mockParseCsvFile.mockReturnValue(slowPromise);
      mockAutoDetectMapping.mockReturnValue({});

      const { result } = renderHook(() => useImportWizard());

      // Start first call
      const firstFileSelect = new Promise<void>((resolve, reject) => {
        act(() => {
          result.current
            .handleFileSelect(new File(['a'], 'a.csv'))
            .then(resolve, reject);
        });
      });

      expect(result.current.isProcessing).toBe(true);

      // Second call should be ignored
      await act(async () => {
        await result.current.handleFileSelect(new File(['b'], 'b.csv'));
      });

      expect(mockParseCsvFile).toHaveBeenCalledTimes(1);

      // Resolve first
      await act(async () => {
        resolvePromise({
          headers: ['a'],
          rows: [],
          separator: ',',
          encoding: 'utf-8',
          fileName: 'a.csv',
          rowCount: 0,
        });
        await firstFileSelect;
      });

      expect(result.current.isProcessing).toBe(false);
    });
  });

  describe('handleMappingConfirm', () => {
    it('advances step and populates rows on success', async () => {
      // Setup: file is already parsed
      const parsedData = {
        headers: ['date', 'title', 'amount'],
        rows: [{ date: '2026-01-01', title: 'BIEDRONKA', amount: '-50' }],
        separator: ';',
        encoding: 'utf-8',
        fileName: 'test.csv',
        rowCount: 1,
      };
      useImportWizardStore.setState({
        // Test przechodzi w Vitest, ale nie jest zgodny z domenowym kontraktem,
        parsedData,
        columnMapping: { date: 'date', title: 'title', amount: 'amount' },
      });

      const transformed: ReadonlyArray<TransactionRow> = [
        {
          id: '1',
          date: '2026-01-01',
          title: 'BIEDRONKA',
          amount: -50,
          currency: 'PLN',
          status: 'ok',
        },
      ];
      const anonymizationEntries: ReadonlyArray<AnonymizationEntry> = [
        {
          rowIndex: 0,
          originalTitle: 'BIEDRONKA',
          anonymizedTitle: 'BIEDRONKA',
          spans: [],
          status: 'safe',
          accepted: true,
        },
      ];
      // a test sprawdza tylko lokalny krok (0→1). Nie pokrywa realnego flow 1→2→3
      const withDuplicates = [
        { ...getArrayEntry(transformed, 0), isDuplicate: false },
      ];

      mockTransformRows.mockReturnValue(transformed);
      mockLoadAll.mockResolvedValue({
        firstNames: new Set<string>(),
        surnames: new Set<string>(),
        merchants: new Set<string>(),
        cities: new Set<string>(),
        phrases: new Set<string>(),
      } satisfies DictionarySet);
      mockProcessRows.mockReturnValue(anonymizationEntries);
      mockDetectDuplicatesInBatch.mockReturnValue(withDuplicates);

      const { result } = renderHook(() => useImportWizard());

      await act(async () => {
        await result.current.handleMappingConfirm();
      });

      // Assert on observable state, not mock call counts
      expect(result.current.step).toBe(1);
      expect(result.current.hasRows).toBe(true);
      expect(result.current.rowCount).toBe(1);
      expect(result.current.parseError).toBeUndefined();
      expect(result.current.isProcessing).toBe(false);
    });

    it('does not advance step on double-click (isProcessing guard)', async () => {
      useImportWizardStore.setState({
        parsedData: {
          headers: [],
          rows: [],
          separator: ',',
          encoding: 'utf-8',
          fileName: 'empty.csv',
          rowCount: 0,
        },
        columnMapping: {},
      });

      const resolveTransform = vi.fn<() => void>();
      mockTransformRows.mockReturnValue([]);
      mockLoadAll.mockReturnValue(
        new Promise<DictionarySet>((resolve) => {
          resolveTransform.mockImplementation(() => {
            resolve({
              firstNames: new Set<string>(),
              surnames: new Set<string>(),
              merchants: new Set<string>(),
              cities: new Set<string>(),
              phrases: new Set<string>(),
            });
          });
        }),
      );
      mockProcessRows.mockReturnValue([]);
      mockDetectDuplicatesInBatch.mockReturnValue([]);

      const { result } = renderHook(() => useImportWizard());

      // Start first call
      const firstMapping = new Promise<void>((resolve, reject) => {
        act(() => {
          result.current.handleMappingConfirm().then(resolve, reject);
        });
      });

      expect(result.current.isProcessing).toBe(true);

      // Second call should be ignored — step should not advance twice
      await act(async () => {
        await result.current.handleMappingConfirm();
      });

      // Still processing (first call not resolved)
      expect(result.current.isProcessing).toBe(true);
      expect(result.current.step).toBe(0);

      // Clean up — resolve first call
      await act(async () => {
        resolveTransform();
        await firstMapping;
      });

      // Now step advanced exactly once
      expect(result.current.step).toBe(1);
      expect(result.current.isProcessing).toBe(false);
    });

    it('sets parseError when processing fails', async () => {
      useImportWizardStore.setState({
        // obiektu utrzymywanego tylko przez testowy typ inference.
        parsedData: {
          headers: ['a'],
          rows: [{ a: '1' }],
          fileName: 'failure.csv',
          separator: ',',
          encoding: 'utf-8',
          rowCount: 1,
        },
        columnMapping: { a: 'date' },
      });

      mockTransformRows.mockImplementation(() => {
        throw new Error('Transform failed');
      });

      const { result } = renderHook(() => useImportWizard());

      await act(async () => {
        await result.current.handleMappingConfirm();
      });

      expect(result.current.parseError).toBe('Transform failed');
    });
  });

  describe('navigation', () => {
    it('handleNextStep increments step', () => {
      const { result } = renderHook(() => useImportWizard());

      act(() => {
        result.current.handleNextStep();
      });

      expect(result.current.step).toBe(1);
    });

    it('handlePrevStep decrements step', () => {
      useImportWizardStore.setState({ step: 2 });

      const { result } = renderHook(() => useImportWizard());

      act(() => {
        result.current.handlePrevStep();
      });

      expect(result.current.step).toBe(1);
    });

    it('handlePrevStep does not go below 0', () => {
      const { result } = renderHook(() => useImportWizard());

      act(() => {
        result.current.handlePrevStep();
      });

      expect(result.current.step).toBe(0);
    });

    it('handleNextStep does not go above 4', () => {
      useImportWizardStore.setState({ step: 4 });

      const { result } = renderHook(() => useImportWizard());

      act(() => {
        result.current.handleNextStep();
      });

      expect(result.current.step).toBe(4);
    });

    it('handleReset sets step to 0 and clears state', () => {
      useImportWizardStore.setState({
        step: 3,
        rows: [
          {
            id: '1',
            date: '',
            title: '',
            amount: 0,
            currency: '',
            status: 'ok',
          },
        ],
      });

      const { result } = renderHook(() => useImportWizard());

      act(() => {
        result.current.handleReset();
      });

      expect(result.current.step).toBe(0);
      expect(result.current.hasRows).toBe(false);
      expect(result.current.isFileLoaded).toBe(false);
    });
  });
});
