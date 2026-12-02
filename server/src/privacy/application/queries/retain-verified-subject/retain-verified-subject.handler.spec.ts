import { RetainVerifiedSubjectHandler } from '@privacy/application/queries/retain-verified-subject';
import { ReadVerifiedSubjectHandler } from '@privacy/application/queries/read-verified-subject';
import { ReadRetainedSubjectHandler } from '@privacy/application/queries/read-retained-subject';
import { createDataAccessCommandFixture } from '@privacy/testing/data-access-command-fixture';

describe('RetainVerifiedSubjectHandler', () => {
  it('does not store an empty snapshot for a verified case without backend matches', async () => {
    const { repository, protector, pending } = createDataAccessCommandFixture();
    const source = {
      read: jest
        .fn()
        .mockResolvedValue([
          { source: 'Account', outcome: 'NoMatch', values: [] },
        ]),
    };
    const handler = new RetainVerifiedSubjectHandler(
      new ReadVerifiedSubjectHandler(
        new ReadRetainedSubjectHandler(repository, protector),
        source,
      ),
      protector,
    );
    await expect(
      handler.execute(pending.changeScope(['Account'])),
    ).resolves.toBeNull();
    expect(source.read).toHaveBeenCalledWith(
      expect.objectContaining({ scope: ['Account'] }),
    );
    expect(repository.save).not.toHaveBeenCalled();
  });
});
