import { STUB_MAPPINGS } from '@dictionaries/infrastructure/dictionary-seed-mappings';
import { processDictionarySeedMappings } from '@dictionaries/infrastructure/process-dictionary-seed-mappings';
import type { DictionarySeedMapping } from '@dictionaries/infrastructure/dictionary-seed-mappings';

describe('processDictionarySeedMappings', () => {
  it('processes mappings in order and totals their outcomes', async () => {
    const processMapping = jest.fn(async (_mapping: DictionarySeedMapping) => ({
      inserted: 2,
      skipped: 1,
    }));

    const outcome = await processDictionarySeedMappings(
      STUB_MAPPINGS.slice(0, 2),
      processMapping,
    );

    expect(processMapping.mock.calls).toHaveLength(2);
    expect(processMapping.mock.calls[0]?.[0]).toBe(STUB_MAPPINGS[0]);
    expect(processMapping.mock.calls[1]?.[0]).toBe(STUB_MAPPINGS[1]);
    expect(outcome).toEqual({ inserted: 4, skipped: 2 });
  });

  it('keeps processing after a mapping yields no outcome', async () => {
    const processMapping = jest
      .fn()
      .mockResolvedValueOnce(undefined)
      .mockResolvedValueOnce({ inserted: 3, skipped: 0 });

    const outcome = await processDictionarySeedMappings(
      STUB_MAPPINGS.slice(0, 2),
      processMapping,
    );

    expect(processMapping.mock.calls).toHaveLength(2);
    expect(outcome).toEqual({ inserted: 3, skipped: 0 });
  });

  it('returns zero totals for no mappings', async () => {
    const processMapping = jest.fn();

    const outcome = await processDictionarySeedMappings([], processMapping);

    expect(processMapping).not.toHaveBeenCalled();
    expect(outcome).toEqual({ inserted: 0, skipped: 0 });
  });
});
