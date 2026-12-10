import { mapRotationTranscriptToResponse } from '@vault-protocol/application/mappers/mapRotationTranscriptToResponse';
import { buildVaultRotationTranscript } from '@vault-protocol/testing/buildVaultRotationTranscript';
import { finalizeRotationSchema } from '@vault-protocol/presentation/dto/dual-root-rotation/finalizeRotationSchema';

describe('finalizeRotationSchema', () => {
  it('accepts the signed transcript response and bounded signatures', () => {
    const transcript = mapRotationTranscriptToResponse(
      buildVaultRotationTranscript(),
    );

    expect(
      finalizeRotationSchema.safeParse({
        transcript,
        deviceSignature: 'a'.repeat(128),
        recoverySignature: 'b'.repeat(128),
      }).success,
    ).toBe(true);
  });
});
