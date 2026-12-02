import { mapAccessAuditRow } from '@privacy/infrastructure/mappers/map-access-audit-row';
import { mapAccessAuditWrite } from '@privacy/infrastructure/mappers/map-access-audit-write';
import { mapAccessPackageRow } from '@privacy/infrastructure/mappers/map-access-package-row';

describe('Privacy storage projections', () => {
  const at = new Date('2026-02-02T00:00:00.000Z');

  it('round-trips an audit entry including an idempotency receipt', () => {
    const entry = {
      actorRef: 'operator',
      at: at.toISOString(),
      action: 'PreparePackage',
      idempotencyKey: 'key',
      fingerprint: 'fingerprint',
      packageRevision: 7,
      packageDigest: 'digest',
      generationVersion: 4,
    };
    const row = mapAccessAuditWrite('case', 8, entry);
    expect(row).toEqual({ requestId: 'case', version: 8, ...entry, at });
    expect(
      mapAccessAuditRow({ requestId: 'case', version: 8, ...entry, at }),
    ).toEqual(entry);
  });

  it('maps absent nullable audit and package fields', () => {
    expect(
      mapAccessAuditRow({
        requestId: 'case',
        version: 1,
        action: 'Opened',
        at,
        actorRef: null,
        idempotencyKey: null,
        fingerprint: null,
        packageRevision: null,
        packageDigest: null,
        generationVersion: null,
      }),
    ).toEqual({ action: 'Opened', at: at.toISOString() });
    const pack = {
      requestId: 'case',
      revision: 1,
      encryptedPackage: 'ciphertext',
      expiresAt: at,
    };
    expect(mapAccessPackageRow({ ...pack, grantDigest: null })).toEqual({
      revision: 1,
      encryptedPackage: 'ciphertext',
      expiresAt: at,
    });
    expect(
      mapAccessPackageRow({ ...pack, grantDigest: 'grant' }),
    ).toHaveProperty('grantDigest', 'grant');
  });
});
