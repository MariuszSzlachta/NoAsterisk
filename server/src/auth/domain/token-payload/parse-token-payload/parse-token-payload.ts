import type { TokenJsonValue, TokenPayload } from '@auth/domain/ports/token';
import { tokenPayloadSchema } from '@auth/domain/token-payload/token-payload-schema';

export const parseTokenPayload = (
  value: TokenJsonValue | undefined,
): TokenPayload | undefined => {
  const result = tokenPayloadSchema.safeParse(value);
  return result.success ? result.data : undefined;
};
