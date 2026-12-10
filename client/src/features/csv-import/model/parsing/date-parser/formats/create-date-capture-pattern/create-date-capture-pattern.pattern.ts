export const createDateCapturePattern = (
  captureLengths: ReadonlyArray<number>,
): RegExp => {
  const source = captureLengths
    .map((length) => `(.{${String(length)}})`)
    .join('');

  return new RegExp(source || '.*', 's');
};
