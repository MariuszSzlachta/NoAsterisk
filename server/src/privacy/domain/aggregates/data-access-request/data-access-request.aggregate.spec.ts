import { DataAccessRequest } from '@privacy/domain/aggregates/data-access-request';
import type { SourceAssessment } from '@privacy/domain/aggregates/data-access-request/types';
import { DataAccessInvariant } from '@privacy/domain/errors/data-access-invariant';
import { openRequestFixture } from '@privacy/domain/test-support/open-request-fixture';

describe('DataAccessRequest', () => {
  const assessment: SourceAssessment = {
    source: 'Mail',
    outcome: 'NoMatch',
    searchedFrom: '2025-01-01T10:00:00.000Z',
    searchedThrough: '2026-01-31T11:00:00.000Z',
    checkedAt: '2026-02-03T10:00:00.000Z',
    evidenceRef: 'mail-search-record',
  };

  const authorization = {
    method: 'OperatorVerified',
    evidenceRef: 'verification-record',
    recipientRef: 'verified-recipient',
  };

  const digest = 'a'.repeat(64);

  it('starts on the date of receipt even when opened later', () => {
    const request = openRequestFixture();
    expect(request.record).toMatchObject({ version: 1, state: 'Received' });
    expect(request.deadline).toBe('2026-02-28');
    expect(request.originalDeadline).toBe('2026-02-28');
    expect(
      request.extend({
        months: 2,
        reason: 'Archived correspondence',
        notifiedAt: '2026-02-28T20:00:00.000Z',
        evidenceRef: 'notice-record',
      }).deadline,
    ).toBe('2026-04-30');
    expect(() =>
      request.extend({
        months: 2,
        reason: 'Archived correspondence',
        notifiedAt: '2026-02-28T23:00:00.000Z',
        evidenceRef: 'notice-record',
      }),
    ).toThrow(DataAccessInvariant);
  });

  it('restores a reviewed request without sharing mutable state', () => {
    const reviewed = openRequestFixture()
      .beginVerification()
      .verify({ kind: 'Verified', ...authorization })
      .assess(assessment)
      .review({ decision: { kind: 'Full' }, digest, revision: 5 });
    const copy = new DataAccessRequest(reviewed.record);
    expect(copy.record).toEqual(reviewed.record);
    expect(copy.record).not.toBe(reviewed.record);
    expect(
      () => new DataAccessRequest({ ...reviewed.record, draft: undefined }),
    ).toThrow(DataAccessInvariant);
  });

  it('binds approval and delivery to the exact package and recipient', () => {
    const reviewed = openRequestFixture()
      .beginVerification()
      .verify({ kind: 'Verified', ...authorization })
      .assess(assessment)
      .review({ decision: { kind: 'Full' }, digest, revision: 5 });
    const approval = {
      revision: 5,
      digest,
      operatorId: 'operator',
      at: '2026-02-04T10:00:00.000Z',
    };
    expect(() => reviewed.approve({ ...approval, revision: 4 })).toThrow(
      DataAccessInvariant,
    );
    expect(() =>
      reviewed.approve({ ...approval, digest: 'c'.repeat(64) }),
    ).toThrow(DataAccessInvariant);
    const approved = reviewed.approve(approval);
    const delivery = {
      revision: 5,
      recipientRef: authorization.recipientRef,
      at: '2026-02-04T11:00:00.000Z',
      evidenceRef: 'delivery-record',
    };
    expect(() =>
      approved.deliver({ ...delivery, recipientRef: 'wrong' }),
    ).toThrow(DataAccessInvariant);
    expect(() => approved.deliver({ ...delivery, revision: 4 })).toThrow(
      DataAccessInvariant,
    );
    expect(approved.deliver(delivery).close(delivery.at).record).toMatchObject({
      version: 8,
      state: 'Closed',
      delivery,
    });
    expect(approved.assess(assessment).record.approval).toBeUndefined();
    expect(approved.changeScope(['Logs']).record).toMatchObject({
      assessments: [],
      state: 'Collection',
    });
  });

  it('requires a disposition for an unresolved source and keeps it unresolved', () => {
    const request = openRequestFixture()
      .beginVerification()
      .verify({ kind: 'Verified', ...authorization });
    const unresolved: SourceAssessment = {
      ...assessment,
      outcome: 'Unresolved',
    };
    const draft = { revision: 5, digest };
    expect(() =>
      request.review({ ...draft, revision: 4, decision: { kind: 'Full' } }),
    ).toThrow(DataAccessInvariant);
    expect(() =>
      request
        .assess(unresolved)
        .review({ ...draft, decision: { kind: 'Full' } }),
    ).toThrow(DataAccessInvariant);
    expect(() =>
      request.assess(unresolved).review({
        ...draft,
        decision: { kind: 'Partial', reason: 'Cannot access archive' },
      }),
    ).toThrow(DataAccessInvariant);
    const assessed = request.assess({
      ...unresolved,
      limitation: 'Archive unavailable',
    });
    expect(
      assessed.review({
        ...draft,
        decision: { kind: 'Partial', reason: 'Cannot access archive' },
      }).record.assessments,
    ).toEqual([{ ...unresolved, limitation: 'Archive unavailable' }]);
  });

  it('allows a reasoned refusal with an unconfirmed subject', () => {
    const request = openRequestFixture()
      .beginVerification()
      .verify({ kind: 'Unconfirmed', ...authorization });
    expect(() => request.assess(assessment)).toThrow(DataAccessInvariant);
    expect(() =>
      request.review({
        revision: 4,
        digest,
        decision: { kind: 'Refused', reason: '' },
      }),
    ).toThrow(DataAccessInvariant);
    expect(
      request.review({
        revision: 4,
        digest,
        decision: {
          kind: 'Refused',
          reason: 'Identity could not be established',
        },
      }).record.state,
    ).toBe('Review');
  });
  it('requires review before approval and allows a new revision to replace approval', () => {
    const pending = openRequestFixture()
      .beginVerification()
      .verify({ kind: 'Verified', ...authorization })
      .assess(assessment);
    const approval = {
      revision: 5,
      digest,
      operatorId: 'operator',
      at: '2026-02-04T10:00:00.000Z',
    };
    expect(() => pending.approve(approval)).toThrow(DataAccessInvariant);
    expect(() => pending.changeDeliveryAccess(5, false)).toThrow(
      DataAccessInvariant,
    );
    const reviewed = pending.review({
      revision: 5,
      digest,
      decision: { kind: 'Full' },
    });
    expect(
      reviewed.review({ revision: 6, digest, decision: { kind: 'Full' } })
        .record.draft?.revision,
    ).toBe(6);
    const approved = reviewed.approve(approval);
    const replaced = approved.review({
      revision: 7,
      digest,
      decision: { kind: 'Full' },
    });
    expect(replaced.record).toMatchObject({
      state: 'Review',
      draft: { revision: 7 },
      approval: undefined,
    });
  });
  it.each<Partial<SourceAssessment>>([
    { source: 'Copies' },
    { evidenceRef: '   ' },
    { searchedFrom: '2026-02-01T10:00:00.000Z' },
    { searchedThrough: '2026-01-31T12:00:00.000Z' },
    { checkedAt: '2026-01-31T10:00:00.000Z' },
  ])(
    'rejects source evidence outside the declared scope or time window (%j)',
    (invalid) => {
      const pending = openRequestFixture()
        .beginVerification()
        .verify({ kind: 'Verified', ...authorization });
      const before = pending.record;
      expect(() => pending.assess({ ...assessment, ...invalid })).toThrow(
        DataAccessInvariant,
      );
      expect(pending.record).toEqual(before);
    },
  );

  it.each([{ method: '' }, { evidenceRef: '' }, { recipientRef: '' }])(
    'requires complete verification references (%j)',
    (missing) => {
      const request = openRequestFixture().beginVerification();
      expect(() =>
        request.verify({ kind: 'Verified', ...authorization, ...missing }),
      ).toThrow(DataAccessInvariant);
      expect(request.record.state).toBe('Verification');
    },
  );

  it('prevents a second extension and rejects approval or delivery with impossible timestamps', () => {
    const request = openRequestFixture();
    const extension = {
      months: 2,
      reason: 'Archived records',
      notifiedAt: '2026-02-05T00:00:00.000Z',
      evidenceRef: 'notice',
    } satisfies Parameters<DataAccessRequest['extend']>[0];
    const extended = request.extend(extension);
    expect(() => extended.extend(extension)).toThrow(DataAccessInvariant);
    const verified = request
      .beginVerification()
      .verify({ kind: 'Verified', ...authorization })
      .assess(assessment);
    const reviewed = verified.review({
      revision: 5,
      digest,
      decision: { kind: 'Full' },
    });
    const commonApproval = { revision: 5, digest, operatorId: 'operator' };
    expect(() =>
      reviewed.approve({ ...commonApproval, at: '2026-01-01T00:00:00.000Z' }),
    ).toThrow(DataAccessInvariant);
    const approved = reviewed.approve({
      ...commonApproval,
      at: '2026-02-05T00:00:00.000Z',
    });
    expect(() =>
      approved.deliver({
        revision: 5,
        recipientRef: authorization.recipientRef,
        evidenceRef: 'receipt',
        at: '2026-02-04T00:00:00.000Z',
      }),
    ).toThrow(DataAccessInvariant);
    expect(() => approved.close('2026-02-06T00:00:00.000Z')).toThrow(
      DataAccessInvariant,
    );
  });
});
