export const encodeWebauthnPublicKey = (value: Uint8Array): string =>
  Buffer.from(value).toString('base64');
