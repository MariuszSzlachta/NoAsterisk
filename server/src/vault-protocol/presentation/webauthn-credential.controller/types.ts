import type { z } from 'zod';

import type { authenticationSchema } from '@vault-protocol/presentation/webauthn-credential.controller/authentication-schema';
import type { contextSchema } from '@vault-protocol/presentation/webauthn-credential.controller/context-schema';
import type { registrationSchema } from '@vault-protocol/presentation/webauthn-credential.controller/registration-schema';

export type ContextDto = z.infer<typeof contextSchema>;
export type RegistrationDto = z.infer<typeof registrationSchema>;
export type AuthenticationDto = z.infer<typeof authenticationSchema>;
