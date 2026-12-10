import type { vaultProtocolConstants } from '#shared/adapters/vault-protocol/vault-protocol-constants';

export interface RecordEnvelopeHeader {
  readonly formatVersion: typeof vaultProtocolConstants.protocolVersion;
  readonly cryptoSuite: typeof vaultProtocolConstants.cryptoSuite;
  readonly accountId: string;
  readonly workspaceId: string;
  readonly vaultId: string;
  readonly keyId: string;
  readonly collection: string;
  readonly recordId: string;
  readonly nonce: string;
}

export interface SnapshotEnvelopeHeader {
  readonly formatVersion: typeof vaultProtocolConstants.protocolVersion;
  readonly cryptoSuite: typeof vaultProtocolConstants.cryptoSuite;
  readonly accountId: string;
  readonly workspaceId: string;
  readonly vaultId: string;
  readonly keyId: string;
  readonly revision: number;
  readonly previousEnvelopeHash: string;
  readonly createdByDeviceId: string;
  readonly createdAt: string;
  readonly nonce: string;
}

export interface VmkEnvelopeHeader {
  readonly formatVersion: typeof vaultProtocolConstants.vmkEnvelopeVersion;
  readonly cryptoSuite: typeof vaultProtocolConstants.cryptoSuite;
  readonly purpose: string;
  readonly accountId: string;
  readonly workspaceId: string;
  readonly vaultId: string;
  readonly keyId: string;
  readonly deviceId: string;
  readonly credentialId: string;
  readonly nonce: string;
}
