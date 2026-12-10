import { mapAccessRequestRow } from '@privacy/infrastructure/mappers/map-access-request-row';
import { mapAccessRequestWrite } from '@privacy/infrastructure/mappers/map-access-request-write';
import { mapOperatorCase } from '@privacy/application/mappers/map-operator-case';
import { createDataAccessCommandFixture } from '@privacy/testing/data-access-command-fixture';
import { parseJsonValue } from '@shared/application/parse-json-value';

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
    const malformedRecord = parseJsonValue(
      JSON.stringify({ ...restored.record, receivedAt: 'invalid' }),
    );
    if (malformedRecord === undefined) {
      throw new Error('Malformed fixture must be serialized JSON');
    }

    expect(() => mapAccessRequestRow(malformedRecord)).toThrow('receivedAt');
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
    const write = mapAccessRequestWrite(closed);
    expect(write.purgeAt).toBeInstanceOf(Date);
    expect(write.record).toMatchObject({
      type: 'Article15',
      responseAt: at,
      outcome: 'Refused',
      closedAt: at,
    });
    expect(write.record).not.toHaveProperty('verification');
    expect(mapOperatorCase(closed)).not.toHaveProperty('verification');
    expect(mapOperatorCase(closed)).toMatchObject({
      state: 'Closed',
      responseAt: at,
    });
  });
});
