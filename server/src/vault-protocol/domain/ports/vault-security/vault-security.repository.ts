import type { EnableHighSecurityRequest } from '@vault-protocol/domain/ports/vault-security/types';

export interface VaultSecurityRepository {
  enablePasskeyUnlock(request: EnableHighSecurityRequest): Promise<void>;
  enableHighSecurity(request: EnableHighSecurityRequest): Promise<void>;
  disableHighSecurity(request: EnableHighSecurityRequest): Promise<void>;
}
