import { mapAccessAuditWrite } from '@privacy/infrastructure/mappers/map-access-audit-write';

describe('mapAccessAuditWrite', () => {
  it('maps audit metadata and converts its timestamp to a database date', () => {
    expect(
      mapAccessAuditWrite('request-1', 3, {
        actorRef: 'operator-1',
        action: 'Approve',
        at: '2026-02-02T10:00:00.000Z',
        idempotencyKey: 'attempt-1',
        fingerprint: 'fingerprint-1',
        packageRevision: 3,
        packageDigest: 'a'.repeat(64),
        generationVersion: 2,
      }),
    ).toEqual({
      requestId: 'request-1',
      version: 3,
      actorRef: 'operator-1',
      action: 'Approve',
      at: new Date('2026-02-02T10:00:00.000Z'),
      idempotencyKey: 'attempt-1',
      fingerprint: 'fingerprint-1',
      packageRevision: 3,
      packageDigest: 'a'.repeat(64),
      generationVersion: 2,
    });
  });
});
