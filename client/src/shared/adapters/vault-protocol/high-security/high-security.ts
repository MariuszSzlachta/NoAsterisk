import { disableHighSecurity } from '#shared/adapters/vault-protocol/high-security/disable-high-security';
import { enableHighSecurity } from '#shared/adapters/vault-protocol/high-security/enable-high-security';

export const highSecurity = Object.freeze({
  enable: enableHighSecurity,
  disable: disableHighSecurity,
});
