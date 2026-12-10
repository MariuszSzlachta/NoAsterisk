import type { DictionaryRepository } from '@dictionaries/domain/ports/dictionary.repository';

export const buildMockRepo = (): jest.Mocked<DictionaryRepository> => ({
  findByType: jest.fn(),
  findAll: jest.fn(),
  findById: jest.fn(),
  save: jest.fn(),
  saveBatch: jest.fn(),
  delete: jest.fn(),
  existsByTypeAndValue: jest.fn(),
});
