import { changeDeliveryAccess } from '@privacy/application/commands/change-delivery-access/change-delivery-access';
import { createDataAccessCommandFixture } from '@privacy/testing/data-access-command-fixture';
import { createDeliveryCredentials } from '@privacy/application/policies/create-delivery-credentials';
import { digestDeliveryCredentials } from '@privacy/application/policies/digest-delivery-credentials';

describe('changeDeliveryAccess', () => {
  it('returns the original credentials for a matching active grant receipt', async () => {
    const { pending, repository, protector, getRequest } =
      createDataAccessCommandFixture();
    const revision = pending.record.version + 1;
    const digest = 'package-digest';
    const reviewed = pending.review({
      revision,
      digest,
      decision: { kind: 'Refused', reason: 'NoData' },
    });
    const approved = reviewed.approve({
      revision,
      digest,
      operatorId: 'operator',
      at: '2026-03-01T10:00:00.000Z',
    });
    repository.find.mockResolvedValue(approved);
    const id = approved.record.id;
    const actorRef = 'operator';
    const idempotencyKey = 'grant-key';
    const credentials = createDeliveryCredentials(
      protector,
      id,
      revision,
      idempotencyKey,
    );
    const fingerprint = digestDeliveryCredentials(
      protector,
      id,
      revision,
      approved.record.verification?.recipientRef ?? '',
      credentials,
    );
    repository.findReceipt.mockResolvedValue({
      action: 'GrantDelivery',
      actorRef,
      fingerprint,
      at: '2026-03-01T10:01:00.000Z',
    });
    repository.findPackage.mockResolvedValue({
      revision,
      encryptedPackage: 'opaque',
      expiresAt: new Date('2030-01-01'),
      grantDigest: fingerprint,
    });

    await expect(
      changeDeliveryAccess(
        getRequest,
        repository,
        protector,
        actorRef,
        id,
        approved.record.version,
        { kind: 'Grant', idempotencyKey },
      ),
    ).resolves.toEqual(credentials);
    expect(repository.save).not.toHaveBeenCalled();
  });
});
