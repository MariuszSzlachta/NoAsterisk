import { isBackendDataSource } from '@privacy/application/policies/is-backend-data-source';

describe('isBackendDataSource', () => {
  it('accepts each backend source', () => {
    expect(isBackendDataSource('Account')).toBe(true);
    expect(isBackendDataSource('Permissions')).toBe(true);
    expect(isBackendDataSource('Invitations')).toBe(true);
    expect(isBackendDataSource('Passkeys')).toBe(true);
    expect(isBackendDataSource('Devices')).toBe(true);
    expect(isBackendDataSource('Vault')).toBe(true);
  });

  it('rejects each external source', () => {
    expect(isBackendDataSource('Logs')).toBe(false);
    expect(isBackendDataSource('Mail')).toBe(false);
    expect(isBackendDataSource('Copies')).toBe(false);
  });
});
