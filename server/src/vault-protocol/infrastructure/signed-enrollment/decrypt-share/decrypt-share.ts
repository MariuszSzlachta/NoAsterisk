import { DomainError } from '@budget/domain';
import { ServerShareEncryptionAdapter } from '@vault-protocol/infrastructure/server-share-encryption.adapter';
import { encryptedEnrollmentShareSchema } from '@vault-protocol/infrastructure/signed-enrollment/encrypted-share-schema';
import { parseJsonValue } from '@shared/application/parse-json-value';

export const decryptSignedEnrollmentShare = (
  serialized: string,
): Uint8Array => {
  try {
    const encrypted = encryptedEnrollmentShareSchema.safeParse(
      parseJsonValue(serialized),
    );
    if (!encrypted.success) {
      throw new DomainError('Enrollment unavailable');
    }

    return new ServerShareEncryptionAdapter().decrypt(encrypted.data);
  } catch {
    throw new DomainError('Enrollment unavailable');
  }
};
