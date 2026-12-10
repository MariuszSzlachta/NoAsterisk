export const encodeUtf8 = (value: string): Uint8Array =>
  new TextEncoder().encode(value);
