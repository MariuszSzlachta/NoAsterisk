import { z } from 'zod';

export const readPrivacyOperators = (
  value: string | undefined,
): ReadonlySet<string> => {
  const parsed = z
    .array(z.uuid())
    .min(1)
    .safeParse(value?.split(',').map((id) => id.trim()));
  if (!parsed.success) {
    throw new Error('Invalid privacy operator configuration.');
  }

  return new Set(parsed.data);
};
