import { createHash } from 'node:crypto';
import { StreamableFile } from '@nestjs/common';
import { RedeemDataAccessPackageHandler } from '@privacy/application/commands/redeem-data-access-package';
import { digestDeliveryCredentials } from '@privacy/application/policies/digest-delivery-credentials';
import { packageEncryptionContext } from '@privacy/application/policies/package-encryption-context';
import { createDataAccessCommandFixture } from '@privacy/testing/data-access-command-fixture';
import { DataAccessDeliveryController } from '@privacy/presentation/controllers/data-access-delivery';

describe('DataAccessDeliveryController', () => {
  it('streams the approved package with the download response headers', async (): Promise<void> => {
    const { pending, repository, protector } = createDataAccessCommandFixture();
    const body = '{"data":[]}';
    const digest = createHash('sha256').update(body).digest('hex');
    const revision = pending.record.version + 1;
    const approved = pending
      .review({
        revision,
        digest,
        decision: { kind: 'Refused', reason: 'No legal basis' },
      })
      .approve({
        revision,
        digest,
        operatorId: 'operator-1',
        at: '2026-03-01T10:00:00.000Z',
      });
    const id = approved.record.id;
    const credentials = { pickupKey: 'pickup', verificationCode: 'verify' };
    const grantDigest = digestDeliveryCredentials(
      protector,
      id,
      revision,
      'recipient',
      credentials,
    );
    repository.find.mockResolvedValue(approved);
    repository.findPackage.mockResolvedValue({
      revision,
      encryptedPackage: protector.seal(
        body,
        packageEncryptionContext(id, revision),
      ),
      expiresAt: new Date('2030-01-01T00:00:00.000Z'),
      grantDigest,
    });

    const controller = new DataAccessDeliveryController(
      new RedeemDataAccessPackageHandler(repository, protector),
    );
    const file = await controller.redeem(id, credentials);

    expect(file).toBeInstanceOf(StreamableFile);
    expect(file.getHeaders()).toMatchObject({
      type: 'application/json',
      disposition: 'attachment; filename="noasterisk-data-access.json"',
      length: Buffer.byteLength(body),
    });
    expect(file.getStream().read()).toEqual(Buffer.from(body));
  });
});
