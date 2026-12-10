import type { PasskeyLoginConfiguration } from '@vault-protocol/application/passkey-login-configuration/types';

export const getPasskeyLoginConfiguration = (
  environment: Readonly<Record<string, string | undefined>> = process.env,
): PasskeyLoginConfiguration => {
  return {
    deviceId: 'auth-passkey-login',
    getOrigin: () => environment['CORS_ORIGIN'] ?? 'http://localhost:5173',
    getRpId: () => {
      const origin = environment['CORS_ORIGIN'] ?? 'http://localhost:5173';
      return environment['WEBAUTHN_RP_ID'] ?? new URL(origin).hostname;
    },
  };
};
