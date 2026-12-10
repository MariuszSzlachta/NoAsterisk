import { sourceSchema } from '@privacy/infrastructure/schemas/data-access-record/source';

describe('sourceSchema', () => {
  it('accepts supported sources and rejects unsupported sources', () => {
    expect(sourceSchema.safeParse('Account').success).toBe(true);
    expect(sourceSchema.safeParse('Vault').success).toBe(true);
    expect(sourceSchema.safeParse('RawCsv').success).toBe(false);
  });
});
