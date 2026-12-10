import { disableCurrentHighSecurity } from '#shared/adapters/vault-protocol/current-high-security/disable-current-high-security';
import { enableCurrentHighSecurity } from '#shared/adapters/vault-protocol/current-high-security/enable-current-high-security';

export const currentHighSecurity = Object.freeze({
  enable: enableCurrentHighSecurity,
  disable: disableCurrentHighSecurity,
});
