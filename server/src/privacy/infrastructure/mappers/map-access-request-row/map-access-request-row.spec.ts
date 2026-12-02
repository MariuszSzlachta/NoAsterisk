import { mapAccessRequestRow } from '@privacy/infrastructure/mappers/map-access-request-row';
import { mapAccessRequestWrite } from '@privacy/infrastructure/mappers/map-access-request-write';
import { mapOperatorCase } from '@privacy/application/mappers/map-operator-case';
import { createDataAccessCommandFixture } from '@privacy/testing/data-access-command-fixture';

describe('Privacy case projections', () => {
  it('round-trips an open case and exposes the operator deadlines', () => {
    const { pending } = createDataAccessCommandFixture();
    const persisted = mapAccessRequestWrite(pending);
    const restored = mapAccessRequestRow(persisted.record);
    expect(restored.record).toEqual(pending.record);
    expect(mapOperatorCase(restored)).toMatchObject({
      originalDeadline: '2026-02-28',
      deadline: '2026-02-28',
    });
    expect(() =>
      mapAccessRequestRow({ ...restored.record, receivedAt: 'invalid' }),
    ).toThrow();
  });

  it('minimizes the closed record and keeps the response outcome', () => {
    const { pending } = createDataAccessCommandFixture();
    const revision = pending.record.version + 1;
    const digest = 'a'.repeat(64);
    const at = '2026-02-07T10:00:00.000Z';
    const closed = pending
      .review({
        revision,
        digest,
        decision: { kind: 'Refused', reason: 'Reason' },
      })
      .approve({ revision, digest, at, operatorId: 'operator' })
      .deliver({
        revision,
        at,
        recipientRef: 'recipient',
        evidenceRef: 'receipt',
      })
      .close(at);
    expect(mapAccessRequestWrite(closed)).toMatchObject({
      purgeAt: expect.any(Date),
      record: {
        type: 'Article15',
        responseAt: at,
        outcome: 'Refused',
        closedAt: at,
      },
    });
    expect(mapAccessRequestWrite(closed).record).not.toHaveProperty(
      'verification',
    );
    expect(mapOperatorCase(closed)).not.toHaveProperty('verification');
    expect(mapOperatorCase(closed)).toMatchObject({
      state: 'Closed',
      responseAt: at,
    });
  });
});
