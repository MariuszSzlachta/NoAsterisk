import { retainedSubjectDataSchema } from '@privacy/application/ports/retained-subject-data';

describe('retainedSubjectDataSchema', () => {
  it('accepts supported backend sources with JSON values', () => {
    expect(
      retainedSubjectDataSchema.safeParse([
        { source: 'Account', outcome: 'Found', values: [{ id: 'account-1' }] },
      ]).success,
    ).toBe(true);
  });

  it('rejects external sources and additional object properties', () => {
    expect(
      retainedSubjectDataSchema.safeParse([
        { source: 'Mail', outcome: 'Found', values: [] },
      ]).success,
    ).toBe(false);
    expect(
      retainedSubjectDataSchema.safeParse([
        {
          source: 'Account',
          outcome: 'Found',
          values: [],
          secret: 'not-allowed',
        },
      ]).success,
    ).toBe(false);
  });
});
