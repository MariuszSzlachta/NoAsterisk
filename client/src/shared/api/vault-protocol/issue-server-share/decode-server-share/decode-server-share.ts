import { serverShareBase64Pattern } from '#shared/api/vault-protocol/issue-server-share/base64';
import { serverShareContract } from '#shared/api/vault-protocol/issue-server-share/server-share-contract';

export const decodeServerShare = (encoded: string): Uint8Array<ArrayBuffer> => {
  if (!serverShareBase64Pattern.test(encoded)) {
    throw new Error('Invalid ServerShare response');
  }

  const decoded = atob(encoded);
  const bytes = Uint8Array.from(decoded, (character) =>
    character.charCodeAt(0),
  );
  if (bytes.length !== serverShareContract.byteLength) {
    throw new Error('Invalid ServerShare response');
  }

  return bytes;
};
