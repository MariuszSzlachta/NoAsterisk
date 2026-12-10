import type { infer as Infer } from 'zod';
import type { passkeyOptionsSchema } from '@vault-protocol/presentation/passkey-auth.controller/options-schema';
import type { passkeyVerifySchema } from '@vault-protocol/presentation/passkey-auth.controller/verify-schema';
import type { PasskeyLoginResult } from '@vault-protocol/application/passkey-login.handler';

export type OptionsDto = Infer<typeof passkeyOptionsSchema>;
export type VerifyDto = Infer<typeof passkeyVerifySchema>;

export interface PasskeyAuthVerifyResponseDto {
  readonly accessToken: string;
  readonly user: PasskeyLoginResult['user'];
}
