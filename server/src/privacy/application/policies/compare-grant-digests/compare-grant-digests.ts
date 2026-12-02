import { timingSafeEqual } from 'node:crypto';

export const compareGrantDigests = (
  expected: string | undefined,
  candidate: string,
): boolean =>
  expected !== undefined &&
  expected.length === candidate.length &&
  timingSafeEqual(
    Buffer.from(expected, 'ascii'),
    Buffer.from(candidate, 'ascii'),
  );
