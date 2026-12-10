import { prepareDataAccessSchema } from '@privacy/presentation/schemas/prepare-data-access';

describe('prepareDataAccessSchema', () => {
  it('accepts a complete preparation command with a decision and disclosure', () => {
    expect(
      prepareDataAccessSchema.safeParse({
        expectedVersion: 1,
        idempotencyKey: '123e4567-e89b-12d3-a456-426614174000',
        decision: { kind: 'Full' },
        disclosure: {
          confirmation: 'ProcessesData',
          purposes: [],
          categories: [],
          recipients: [],
          retention: [],
          rights: 'Contact the privacy mailbox.',
          complaintAndRemedy: 'Contact the supervisory authority.',
          origins: [],
          automatedDecisions: 'None',
          transferSafeguards: 'Not applicable',
        },
        extracts: [],
      }).success,
    ).toBe(true);
  });

  it('rejects backend sources as external extracts and empty extract text', () => {
    expect(
      prepareDataAccessSchema.safeParse({
        expectedVersion: 1,
        idempotencyKey: '123e4567-e89b-12d3-a456-426614174000',
        decision: { kind: 'Full' },
        disclosure: {
          confirmation: 'ProcessesData',
          purposes: [],
          categories: [],
          recipients: [],
          retention: [],
          rights: 'Contact the privacy mailbox.',
          complaintAndRemedy: 'Contact the supervisory authority.',
          origins: [],
          automatedDecisions: 'None',
          transferSafeguards: 'Not applicable',
        },
        extracts: [{ source: 'Account', text: 'data' }],
      }).success,
    ).toBe(false);
  });
});
