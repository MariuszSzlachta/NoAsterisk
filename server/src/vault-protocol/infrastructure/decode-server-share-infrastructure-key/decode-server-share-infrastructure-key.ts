import { decodeServerShareBase64Field } from '@vault-protocol/infrastructure/decode-server-share-base64-field';

export const decodeServerShareInfrastructureKey = (): Buffer => {
  const keyLength = 32;
  const encoded = process.env['VAULT_INFRASTRUCTURE_KEY_BASE64'];
  if (encoded === undefined) {
    throw new Error('VAULT_INFRASTRUCTURE_KEY_BASE64 is required');
  }

  return decodeServerShareBase64Field(
    encoded,
    keyLength,
    'VAULT_INFRASTRUCTURE_KEY_BASE64',
  );
};
