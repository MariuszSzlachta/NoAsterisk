export const binaryStringToBytes = (value: string): Uint8Array<ArrayBuffer> =>
  Uint8Array.from(value, (character) => character.charCodeAt(0));
