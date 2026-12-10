export const decode = (value: Uint8Array): string =>
  new TextDecoder().decode(value);
