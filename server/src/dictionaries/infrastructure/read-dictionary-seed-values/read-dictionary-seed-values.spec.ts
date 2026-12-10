jest.mock('fs', () => ({
  readFileSync: jest.fn(),
}));

import { readFileSync } from 'fs';
import { readDictionarySeedValues } from '@dictionaries/infrastructure/read-dictionary-seed-values';

describe('readDictionarySeedValues', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns string values from a valid JSON file', () => {
    jest.mocked(readFileSync).mockReturnValue('["one", "two"]');

    const values = readDictionarySeedValues('/seed.json');

    expect(values).toEqual(['one', 'two']);
    expect(readFileSync).toHaveBeenCalledWith('/seed.json', 'utf-8');
  });

  it('returns undefined when file contents are invalid', () => {
    jest.mocked(readFileSync).mockReturnValue('[1, 2]');

    const values = readDictionarySeedValues('/seed.json');

    expect(values).toBeUndefined();
  });

  it('returns undefined when reading the file fails', () => {
    jest.mocked(readFileSync).mockImplementation(() => {
      throw new Error('missing file');
    });
    const values = readDictionarySeedValues('/seed.json');

    expect(values).toBeUndefined();
  });
});
