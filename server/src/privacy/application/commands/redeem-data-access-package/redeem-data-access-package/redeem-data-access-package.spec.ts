import { createHash } from 'node:crypto';
import { redeemDataAccessPackage } from '@privacy/application/commands/redeem-data-access-package/redeem-data-access-package';
import { createDataAccessCommandFixture } from '@privacy/testing/data-access-command-fixture';
import { packageEncryptionContext } from '@privacy/application/policies/package-encryption-context';
import { digestDeliveryCredentials } from '@privacy/application/policies/digest-delivery-credentials';

describe('redeemDataAccessPackage', () => {
  it('returns an already delivered approved package without writing another receipt', async () => {
    const { pending, repository, protector } = createDataAccessCommandFixture();
    const body = '{"data":[]}';
    const digest = createHash('sha256').update(body).digest('hex');
    const revision = pending.record.version + 1;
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
    const recipientRef = approved.record.verification?.recipientRef;
    if (recipientRef === undefined) {
      throw new Error('Expected verified recipient');
    }

    const delivered = approved.deliver({
      revision,
      recipientRef,
      at: '2026-03-02T10:00:00.000Z',
      evidenceRef: 'delivery-1',
    });
    const id = delivered.record.id;
    const credentials = { pickupKey: 'pickup', verificationCode: 'code' };
    const grantDigest = digestDeliveryCredentials(
      protector,
      id,
      revision,
      recipientRef,
      credentials,
    );
    repository.find.mockResolvedValue(delivered);
    repository.findPackage.mockResolvedValue({
      revision,
      encryptedPackage: protector.seal(
        body,
        packageEncryptionContext(id, revision),
      ),
      expiresAt: new Date('2030-01-01'),
      grantDigest,
    });

    await expect(
      redeemDataAccessPackage(repository, protector, id, credentials),
    ).resolves.toBe(body);
    expect(repository.save).not.toHaveBeenCalled();
  });
});
