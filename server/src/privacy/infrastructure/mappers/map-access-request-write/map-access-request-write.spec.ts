import { mapAccessRequestWrite } from '@privacy/infrastructure/mappers/map-access-request-write';
import { openRequestFixture } from '@privacy/domain/test-support/open-request-fixture';

describe('mapAccessRequestWrite', () => {
  it('does not set a purge date for an open case', () => {
    const request = openRequestFixture();
    const write = mapAccessRequestWrite(request);

    expect(write).toMatchObject({
      id: request.record.id,
      version: request.record.version,
      record: request.record,
    });
    expect(write.purgeAt).toBeUndefined();
  });

  it.each([
    ['2026-12-09T23:15:00.000Z', '2027-12-09T23:00:00.000Z'],
    ['2026-06-09T22:15:00.000Z', '2027-06-09T22:00:00.000Z'],
    ['2028-02-29T10:00:00.000Z', '2029-02-27T23:00:00.000Z'],
  ])(
    'retains the minimal record until Warsaw midnight for %s',
    (at, expected) => {
      const digest = 'a'.repeat(64);
      const verified = openRequestFixture().beginVerification().verify({
        kind: 'Unconfirmed',
        method: 'OperatorVerified',
        evidenceRef: 'verification',
        recipientRef: 'recipient',
      });
      const revision = verified.record.version + 1;
      const request = verified
        .review({
          decision: { kind: 'Refused', reason: 'Reason' },
          revision,
          digest,
        })
        .approve({ revision, digest, operatorId: 'operator', at })
        .deliver({
          revision,
          at,
          recipientRef: 'recipient',
          evidenceRef: 'delivery',
        })
        .close(at);
      const write = mapAccessRequestWrite(request);

      expect(write.purgeAt).toEqual(new Date(expected));
      expect(write.record).toEqual({
        id: request.record.id,
        type: 'Article15',
        receivedAt: request.record.receivedAt,
        responseAt: at,
        outcome: 'Refused',
        closedAt: at,
      });
    },
  );
});
