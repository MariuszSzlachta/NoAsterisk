import {
  createCipheriv,
  createDecipheriv,
  createHmac,
  randomBytes,
} from 'node:crypto';
import type { DataAccessPackageProtectorPort } from '@privacy/domain/ports/data-access-package-protector';
import { packageProtection } from '@privacy/infrastructure/constants/package-protection';

export class DataAccessPackageProtector implements DataAccessPackageProtectorPort {
  private readonly key: Buffer;

  constructor(key: string) {
    this.key = Buffer.from(key, 'base64url');
    const hasExpectedLength = this.key.length === packageProtection.keyBytes;
    const isCanonicalKey = this.key.toString('base64url') === key;
    if (!hasExpectedLength || !isCanonicalKey) {
      throw new Error('Invalid privacy package key configuration.');
    }
  }

  seal(body: string, context: string): string {
    const nonce = randomBytes(packageProtection.nonceBytes);
    const cipher = createCipheriv(packageProtection.algorithm, this.key, nonce);
    cipher.setAAD(Buffer.from(context));
    const ciphertext = Buffer.concat([
      cipher.update(body, 'utf8'),
      cipher.final(),
    ]);
    return Buffer.concat([nonce, cipher.getAuthTag(), ciphertext]).toString(
      'base64url',
    );
  }

  open(value: string, context: string): string {
    const bytes = Buffer.from(value, 'base64url');
    const headerLength =
      packageProtection.nonceBytes + packageProtection.tagBytes;
    const decipher = createDecipheriv(
      packageProtection.algorithm,
      this.key,
      bytes.subarray(0, packageProtection.nonceBytes),
    );
    decipher.setAAD(Buffer.from(context));
    decipher.setAuthTag(
      bytes.subarray(packageProtection.nonceBytes, headerLength),
    );
    return Buffer.concat([
      decipher.update(bytes.subarray(headerLength)),
      decipher.final(),
    ]).toString('utf8');
  }

  fingerprint(value: string): string {
    return createHmac('sha256', this.key).update(value).digest('hex');
  }
}
