import { ReadRetainedSubjectHandler } from '@privacy/application/queries/read-retained-subject';
import { RETAINED_COLLECTION_PURPOSE } from '@privacy/application/constants/retained-collection-purpose';
import { createDataAccessCommandFixture } from '@privacy/testing/data-access-command-fixture';
import { ZodError } from 'zod';

describe('ReadRetainedSubjectHandler', () => {
  it('returns only valid retained data for this case and rejects malformed payloads', async () => {
    const { repository, protector, pending } = createDataAccessCommandFixture();
    const { id } = pending.record;
    const context = JSON.stringify([RETAINED_COLLECTION_PURPOSE, id]);
    const handler = new ReadRetainedSubjectHandler(repository, protector);
    const sections = [
      { source: 'Vault', outcome: 'Found', values: [{ revision: 3 }] },
    ];
    repository.findRetainedCollection
      .mockResolvedValueOnce(protector.seal(JSON.stringify(sections), context))
      .mockResolvedValueOnce(
        protector.seal(
          JSON.stringify([{ source: 'Unknown', outcome: 'Found', values: [] }]),
          context,
        ),
      )
      .mockResolvedValueOnce(
        protector.seal(
          JSON.stringify(sections),
          JSON.stringify([RETAINED_COLLECTION_PURPOSE, 'another-case']),
        ),
      );
    await expect(handler.execute(id)).resolves.toEqual(sections);
    await expect(handler.execute(id)).rejects.toThrow(ZodError);
    await expect(handler.execute(id)).rejects.toThrow('unable to authenticate');
  });
});
