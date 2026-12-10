export const toBase64 = (value: Uint8Array): string =>
  btoa(
    Array.from({ length: Math.ceil(value.length / 0x8000) }, (_, index) =>
      String.fromCharCode(...value.slice(index * 0x8000, (index + 1) * 0x8000)),
    ).join(''),
  );
