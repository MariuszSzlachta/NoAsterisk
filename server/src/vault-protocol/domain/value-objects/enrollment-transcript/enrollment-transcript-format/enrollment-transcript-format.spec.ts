import { enrollmentTranscriptFormat } from '@vault-protocol/domain/value-objects/enrollment-transcript/enrollment-transcript-format';

describe('enrollmentTranscriptFormat', () => {
  it('keeps the v2 transcript contract immutable', () => {
    expect(enrollmentTranscriptFormat).toEqual({
      version: 2,
      suite: 'HKDF-SHA256/AES-256-GCM',
      finalizeDomain: 'budgetflow/enrollment-finalize/v2',
      delegationDomain: 'budgetflow/enrollment-delegation/v2',
      ttlMs: 60_000,
      maxTimestampMs: 8_640_000_000_000_000,
      maxIdentifierLength: 128,
      maxPublicKeyLength: 10_000,
      maxEnvelopeLength: 20_000,
      maxSigningBytes: 65_536,
      challengeLength: 43,
      challengeBytes: 32,
      digestLength: 64,
    });
    expect(Object.isFrozen(enrollmentTranscriptFormat)).toBe(true);
  });
});
