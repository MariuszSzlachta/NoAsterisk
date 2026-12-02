import { updateDataAccessSchema } from '@privacy/presentation/schemas/update-data-access';
import { prepareDataAccessSchema } from '@privacy/presentation/schemas/prepare-data-access';
import { openDataAccessSchema } from '@privacy/presentation/schemas/open-data-access';
import { changeDeliverySchema } from '@privacy/presentation/schemas/change-delivery';
import { redeemDataAccessSchema } from '@privacy/presentation/schemas/redeem-data-access';

describe('Privacy HTTP input validation', () => {
  it('requires an expected version and rejects unknown update properties', () => {
    const update = { action: 'BeginVerification' };
    expect(
      updateDataAccessSchema.parse({ expectedVersion: 1, update }),
    ).toEqual({ expectedVersion: 1, update });
    expect(
      updateDataAccessSchema.safeParse({ expectedVersion: 0, update }).success,
    ).toBe(false);
    expect(
      updateDataAccessSchema.safeParse({
        expectedVersion: 1,
        update: { ...update, accountId: 'extra' },
      }).success,
    ).toBe(false);
  });

  it('accepts a source scope and minimal references at intake', () => {
    const intake = {
      receivedAt: '2026-01-31T11:00:00.000Z',
      subjectRef: 'subject-ref',
      requesterRef: 'requester-ref',
      channel: 'Other',
      scope: ['Mail'],
    };
    expect(openDataAccessSchema.parse(intake)).toEqual(intake);
    expect(
      openDataAccessSchema.safeParse({ ...intake, scope: [] }).success,
    ).toBe(false);
    expect(
      openDataAccessSchema.safeParse({
        ...intake,
        subjectRef: 'person@example.test',
      }).success,
    ).toBe(false);
  });

  it('validates access changes and requires both recipient credentials', () => {
    expect(
      changeDeliverySchema.safeParse({
        expectedVersion: 1,
        change: { kind: 'Revoke' },
      }).success,
    ).toBe(true);
    expect(
      changeDeliverySchema.safeParse({
        expectedVersion: 1,
        change: { kind: 'Grant' },
      }).success,
    ).toBe(false);
    const pickupKey = 'a'.repeat(64);
    const verificationCode = 'b'.repeat(64);
    expect(
      redeemDataAccessSchema.parse({ pickupKey, verificationCode }),
    ).toEqual({ pickupKey, verificationCode });
    expect(redeemDataAccessSchema.safeParse({ pickupKey }).success).toBe(false);
  });

  it('requires disclosures and rejects unknown extracts', () => {
    expect(
      prepareDataAccessSchema.safeParse({
        expectedVersion: 1,
        decision: { kind: 'Full' },
      }).success,
    ).toBe(false);
    const fixture = {
      expectedVersion: 1,
      decision: { kind: 'Full' },
      idempotencyKey: '8c96d9ac-bc2d-4ed1-8c22-eaf61805ca3b',
      disclosure: {
        confirmation: 'ProcessesData',
        purposes: [],
        categories: [],
        recipients: [],
        retention: [],
        rights: 'Access',
        complaintAndRemedy: 'Complaint',
        origins: [],
        automatedDecisions: 'None',
        transferSafeguards: 'None',
      },
      extracts: [{ source: 'Logs', text: 'Reviewed access log' }],
    };
    expect(prepareDataAccessSchema.parse(fixture)).toEqual(fixture);
    expect(
      prepareDataAccessSchema.safeParse({
        ...fixture,
        extracts: [{ source: 'Account', text: 'Invalid source' }],
      }).success,
    ).toBe(false);
  });
});
