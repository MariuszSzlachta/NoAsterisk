export const snapshotSignatureConstants: {
  readonly domain: string;
  readonly headerKeys: readonly string[];
} = Object.freeze({
  domain: 'budgetflow/snapshot-signature/v2',
  headerKeys: Object.freeze([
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
  ]),
});
