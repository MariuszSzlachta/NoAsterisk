import { snapshotSignatureConstants } from '@vault-protocol/infrastructure/snapshot-signature-constants';

describe('snapshotSignatureConstants', () => {
  it('preserves the signed domain and canonical header key order', () => {
    expect(snapshotSignatureConstants.domain).toBe(
      'budgetflow/snapshot-signature/v2',
    );
    expect(snapshotSignatureConstants.headerKeys).toEqual([
      'accountId',
      'workspaceId',
      'vaultId',
      'keyId',
      'formatVersion',
      'cryptoSuite',
      'revision',
      'previousEnvelopeHash',
      'createdByDeviceId',
      'createdAt',
      'nonce',
    ]);
  });
});
