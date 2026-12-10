import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { decodeServerShareBase64Field } from '@vault-protocol/infrastructure/decode-server-share-base64-field';
import { decodeServerShareInfrastructureKey } from '@vault-protocol/infrastructure/decode-server-share-infrastructure-key';

interface EncryptedServerShare {
  readonly ciphertext: string;
  readonly nonce: string;
  readonly authTag: string;
  readonly infrastructureKeyVersion: number;
}

export class ServerShareEncryptionAdapter {
  encrypt(serverShare: Uint8Array): EncryptedServerShare {
    const serverShareLength = 32;
    const nonceLength = 12;
    const infrastructureKeyVersion = 1;
    if (serverShare.length !== serverShareLength) {
      throw new Error('ServerShare must contain 32 bytes');
    }

    const nonce = randomBytes(nonceLength);
    const cipher = createCipheriv(
      'aes-256-gcm',
      decodeServerShareInfrastructureKey(),
      nonce,
    );
    const encrypted = Buffer.concat([
      cipher.update(Buffer.from(serverShare)),
      cipher.final(),
    ]);
    return {
      ciphertext: encrypted.toString('base64'),
      nonce: nonce.toString('base64'),
      authTag: cipher.getAuthTag().toString('base64'),
      infrastructureKeyVersion,
    };
  }

  decrypt(encrypted: EncryptedServerShare): Uint8Array {
    const serverShareLength = 32;
    const nonceLength = 12;
    const infrastructureKeyVersion = 1;
    if (encrypted.infrastructureKeyVersion !== infrastructureKeyVersion) {
      throw new Error('Unsupported infrastructure key version');
    }

    const decipher = createDecipheriv(
      'aes-256-gcm',
      decodeServerShareInfrastructureKey(),
      decodeServerShareBase64Field(
        encrypted.nonce,
        nonceLength,
        'ServerShare nonce',
      ),
    );
    decipher.setAuthTag(
      decodeServerShareBase64Field(
        encrypted.authTag,
        16,
        'ServerShare auth tag',
      ),
    );
    const serverShare = Buffer.concat([
      decipher.update(
        decodeServerShareBase64Field(
          encrypted.ciphertext,
          serverShareLength,
          'ServerShare ciphertext',
        ),
      ),
      decipher.final(),
    ]);
    if (serverShare.length !== serverShareLength) {
      throw new Error('Invalid decrypted ServerShare');
    }

    return new Uint8Array(serverShare);
  }
}
