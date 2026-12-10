import { createHash } from 'node:crypto';
import { ChangeDeliveryAccessHandler } from '@privacy/application/commands/change-delivery-access';
import { RedeemDataAccessPackageHandler } from '@privacy/application/commands/redeem-data-access-package';
import { createDataAccessCommandFixture } from '@privacy/testing/data-access-command-fixture';
import { packageEncryptionContext } from '@privacy/application/policies/package-encryption-context';
import { PreviewDataAccessPackageHandler } from '@privacy/application/queries/preview-data-access-package';
import type { DataAccessRequest } from '@privacy/domain/aggregates/data-access-request';
import type { StoredDataAccessPackage } from '@privacy/domain/ports/data-access-request-repository/types';

describe('Approved data access package', () => {
  const setup = (): {
    readonly repository: ReturnType<
      typeof createDataAccessCommandFixture
    >['repository'];
    readonly changeAccess: ChangeDeliveryAccessHandler;
    readonly redeem: RedeemDataAccessPackageHandler;
    readonly preview: PreviewDataAccessPackageHandler;
    readonly grant: { readonly kind: 'Grant'; readonly idempotencyKey: string };
    readonly stored: StoredDataAccessPackage;
    readonly approved: DataAccessRequest;
    readonly body: string;
    readonly id: string;
    readonly revision: number;
    readonly version: number;
    readonly protector: ReturnType<
      typeof createDataAccessCommandFixture
    >['protector'];
    readonly pending: DataAccessRequest;
  } => {
    const { pending, repository, protector, getRequest } =
      createDataAccessCommandFixture();
    const body = '{"data":[{"email":"subject@example.test"}]}';
    const digest = createHash('sha256').update(body).digest('hex');
    const revision = pending.record.version + 1;
    const reviewed = pending.review({
      revision,
      digest,
      decision: { kind: 'Refused', reason: 'Synthetic refusal' },
    });
    const approved = reviewed.approve({
      revision,
      digest,
      operatorId: 'operator',
      at: '2026-03-01T10:00:00.000Z',
    });
    const { id, version } = approved.record;
    repository.find.mockResolvedValue(approved);
    const changeAccess = new ChangeDeliveryAccessHandler(
      getRequest,
      repository,
      protector,
    );
    const redeem = new RedeemDataAccessPackageHandler(repository, protector);
    const preview = new PreviewDataAccessPackageHandler(
      getRequest,
      repository,
      protector,
    );
    const grant = { kind: 'Grant', idempotencyKey: 'key' } satisfies {
      readonly kind: 'Grant';
      readonly idempotencyKey: string;
    };
    const stored = {
      revision,
      encryptedPackage: protector.seal(
        body,
        packageEncryptionContext(id, revision),
      ),
      expiresAt: new Date('2030-01-01'),
    };
    return {
      repository,
      changeAccess,
      redeem,
      preview,
      grant,
      stored,
      approved,
      body,
      id,
      revision,
      version,
      protector,
      pending,
    };
  };

  it('grants access, returns identical credentials on retry and revokes the grant', async () => {
    const { repository, changeAccess, grant, stored, id, version } = setup();
    const credentials = await changeAccess.execute(
      'operator',
      id,
      version,
      grant,
    );
    const write = repository.save.mock.lastCall?.[0];
    const effect = write?.packageEffect;
    if (effect?.kind !== 'Grant' || write === undefined) {
      throw new Error('Expected to persist a grant');
    }

    repository.findReceipt.mockResolvedValue(write.audit);
    repository.findPackage.mockResolvedValue({
      ...stored,
      grantDigest: effect.digest,
    });
    await expect(
      changeAccess.execute('operator', id, version, grant),
    ).resolves.toEqual(credentials);
    await expect(
      changeAccess.execute('other-operator', id, version, grant),
    ).rejects.toMatchObject({ code: 'Conflict' });
    expect(repository.save).toHaveBeenCalledTimes(1);
    await expect(
      changeAccess.execute('operator', id, version, { kind: 'Revoke' }),
    ).resolves.toBeUndefined();
    expect(repository.save).toHaveBeenLastCalledWith(
      expect.objectContaining({ packageEffect: { kind: 'Revoke' } }),
    );
    repository.findPackage.mockResolvedValue(stored);
    await expect(
      changeAccess.execute('operator', id, version, grant),
    ).rejects.toMatchObject({ code: 'Conflict' });
  });

  it('rejects grants for unapproved cases or if the expected version cannot be saved', async () => {
    const { changeAccess, grant, repository, id, version, pending } = setup();
    await expect(
      changeAccess.execute('operator', id, version - 1, grant),
    ).rejects.toMatchObject({ code: 'Conflict' });
    repository.save.mockResolvedValue(false);
    await expect(
      changeAccess.execute('operator', id, version, grant),
    ).rejects.toMatchObject({ code: 'Conflict' });
    await expect(
      changeAccess.execute('operator', id, version, { kind: 'Revoke' }),
    ).rejects.toMatchObject({ code: 'Conflict' });
    repository.find.mockResolvedValue(pending);
    await expect(
      changeAccess.execute('operator', id, version, grant),
    ).rejects.toMatchObject({ code: 'Conflict' });
  });

  it('returns only the approved bytes with both credentials and records delivery once', async () => {
    const {
      repository,
      changeAccess,
      redeem,
      preview,
      stored,
      grant,
      id,
      version,
      revision,
      body,
    } = setup();
    const credentials = await changeAccess.execute(
      'operator',
      id,
      version,
      grant,
    );
    const effect = repository.save.mock.lastCall?.[0].packageEffect;
    if (effect?.kind !== 'Grant' || credentials === undefined) {
      throw new Error('Expected a delivery grant');
    }

    await expect(redeem.execute(id, credentials)).rejects.toMatchObject({
      code: 'Denied',
    });
    repository.findPackage.mockResolvedValue({
      ...stored,
      grantDigest: effect.digest,
    });
    await expect(preview.execute(id, revision)).resolves.toBe(body);
    await expect(preview.execute(id, revision + 1)).rejects.toMatchObject({
      code: 'NotFound',
    });
    await expect(
      redeem.execute(id, { ...credentials, verificationCode: 'different' }),
    ).rejects.toMatchObject({ code: 'Denied' });
    await expect(redeem.execute(id, credentials)).resolves.toBe(body);
    const delivery = repository.save.mock.lastCall?.[0];
    expect(delivery?.request.record).toMatchObject({
      state: 'Delivered',
      delivery: { revision, recipientRef: 'recipient' },
    });
    repository.find.mockResolvedValue(delivery?.request);
    await expect(redeem.execute(id, credentials)).resolves.toBe(body);
    expect(repository.save).toHaveBeenCalledTimes(2);
  });

  it('rejects changed package content and accepts a concurrent delivery only while its grant is active', async () => {
    const {
      repository,
      changeAccess,
      redeem,
      stored,
      grant,
      id,
      version,
      body,
      revision,
      protector,
      approved,
    } = setup();
    const credentials = await changeAccess.execute(
      'operator',
      id,
      version,
      grant,
    );
    const effect = repository.save.mock.lastCall?.[0].packageEffect;
    if (effect?.kind !== 'Grant' || credentials === undefined) {
      throw new Error('Expected a delivery grant');
    }

    const pack = { ...stored, grantDigest: effect.digest };
    repository.findPackage.mockResolvedValueOnce({
      ...pack,
      encryptedPackage: protector.seal(
        'different',
        packageEncryptionContext(id, revision),
      ),
    });
    await expect(redeem.execute(id, credentials)).rejects.toMatchObject({
      code: 'Denied',
    });
    repository.save.mockResolvedValue(false);
    repository.findPackage.mockResolvedValue(pack);
    const delivered = approved.deliver({
      revision,
      recipientRef: 'recipient',
      at: '2026-03-01T10:00:00.000Z',
      evidenceRef: 'delivery',
    });
    repository.find
      .mockResolvedValueOnce(approved)
      .mockResolvedValueOnce(delivered);
    await expect(redeem.execute(id, credentials)).resolves.toBe(body);
    repository.find
      .mockResolvedValueOnce(approved)
      .mockResolvedValueOnce(delivered);
    repository.findPackage
      .mockResolvedValueOnce(pack)
      .mockResolvedValueOnce(stored);
    await expect(redeem.execute(id, credentials)).rejects.toMatchObject({
      code: 'Denied',
    });
    repository.find.mockResolvedValueOnce(undefined);
    await expect(redeem.execute(id, credentials)).rejects.toMatchObject({
      code: 'Denied',
    });
  });
  it('rejects a package that is not approved and permits an identical grant retry after delivery', async () => {
    const {
      repository,
      changeAccess,
      redeem,
      grant,
      stored,
      approved,
      pending,
      id,
      revision,
      version,
    } = setup();
    const credentials = await changeAccess.execute(
      'operator',
      id,
      version,
      grant,
    );
    const write = repository.save.mock.lastCall?.[0];
    const effect = write?.packageEffect;
    if (
      effect?.kind !== 'Grant' ||
      credentials === undefined ||
      write === undefined
    ) {
      throw new Error('Expected to persist a grant');
    }

    repository.find.mockResolvedValueOnce(pending);
    await expect(redeem.execute(id, credentials)).rejects.toMatchObject({
      code: 'Denied',
    });
    const delivered = approved.deliver({
      revision,
      recipientRef: 'recipient',
      at: '2026-03-01T10:00:00.000Z',
      evidenceRef: 'delivery',
    });
    repository.find.mockResolvedValue(delivered);
    repository.findReceipt.mockResolvedValue(write.audit);
    repository.findPackage.mockResolvedValue({
      ...stored,
      grantDigest: effect.digest,
    });
    await expect(
      changeAccess.execute('operator', id, version, grant),
    ).resolves.toEqual(credentials);
    await expect(
      changeAccess.execute('operator', id, delivered.record.version, {
        kind: 'Revoke',
      }),
    ).resolves.toBeUndefined();
  });
});
