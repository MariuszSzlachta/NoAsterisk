import { getWebauthnOrigin } from '@vault-protocol/application/get-webauthn-origin';

export const getWebauthnRpId = (): string =>
  process.env['WEBAUTHN_RP_ID'] ?? new URL(getWebauthnOrigin()).hostname;
