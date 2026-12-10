export const decodeWebauthnPublicKey = (
  value: string,
): Uint8Array<ArrayBuffer> => new Uint8Array(Buffer.from(value, 'base64'));
