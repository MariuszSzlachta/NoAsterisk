import { ImportProfileRepository } from '@import-profiles/application/ports/import-profile.repository';

export const buildRepo = (): jest.Mocked<ImportProfileRepository> => ({
  save: jest.fn().mockImplementation((profile) => Promise.resolve(profile)),
  findById: jest.fn(),
  findByWorkspaceId: jest.fn(),
  findByName: jest.fn(),
  delete: jest.fn(),
});
