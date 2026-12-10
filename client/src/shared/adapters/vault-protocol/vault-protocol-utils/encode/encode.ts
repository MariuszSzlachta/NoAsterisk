export const encode = (value: string): Uint8Array =>
  new TextEncoder().encode(value);
