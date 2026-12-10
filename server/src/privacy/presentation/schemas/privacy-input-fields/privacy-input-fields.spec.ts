import { privacyInputFields } from '@privacy/presentation/schemas/privacy-input-fields';

describe('privacyInputFields', () => {
  it('applies the boundary constraints for references, dates, revisions, digests and sources', () => {
    expect(privacyInputFields.ref.safeParse('subject-1').success).toBe(true);
    expect(
      privacyInputFields.ref.safeParse('subject with spaces').success,
    ).toBe(false);
    expect(
      privacyInputFields.time.safeParse('2026-02-02T10:00:00.000Z').success,
    ).toBe(true);
    expect(privacyInputFields.revision.safeParse(1).success).toBe(true);
    expect(privacyInputFields.revision.safeParse(0).success).toBe(false);
    expect(privacyInputFields.digest.safeParse('a'.repeat(64)).success).toBe(
      true,
    );
    expect(privacyInputFields.source.safeParse('Mail').success).toBe(true);
    expect(privacyInputFields.source.safeParse('Unknown').success).toBe(false);
  });
});
