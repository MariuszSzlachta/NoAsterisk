import { SetMetadata } from '@nestjs/common';
import { IS_PUBLIC_KEY } from '@auth/presentation/decorators/public-metadata-key';

export const Public = (): ReturnType<typeof SetMetadata> =>
  SetMetadata(IS_PUBLIC_KEY, true);
