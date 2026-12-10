import { createDataAccessCommandFixture } from '@privacy/testing/data-access-command-fixture';

describe('createDataAccessCommandFixture', () => {
  it('creates a verified pending request and wires its repository lookup', async (): Promise<void> => {
    const fixture = createDataAccessCommandFixture();

    expect(fixture.pending.record).toMatchObject({
      state: 'Collection',
      version: 3,
      verification: { kind: 'Verified', recipientRef: 'recipient' },
    });
    await expect(
      fixture.getRequest.execute(fixture.pending.record.id),
    ).resolves.toBe(fixture.pending);
    expect(fixture.repository.find).toHaveBeenCalledWith(
      fixture.pending.record.id,
    );
  });
});
