import { InMemoryVaultProtocolState } from '@vault-protocol/infrastructure/in-memory-vault-protocol-state';

it('prepares an enrollment and exposes the active server share by copy', () => {
  const state = new InMemoryVaultProtocolState();
  const prepared = state.prepare(
    'user-1',
    'workspace-1',
    'device-1',
    undefined,
  );

  expect(state.getBootstrap('user-1', 'workspace-1', 'device-1')).toEqual({
    status: 'empty',
    deviceId: 'device-1',
    protocolVersion: 2,
    cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
  });
  expect(
    state.issueServerShare('user-1', 'workspace-1', 'device-1'),
  ).toBeUndefined();
  expect(prepared.serverShare).toHaveLength(32);
});

it('returns no server share for a pending or unknown device', () => {
  expect(
    new InMemoryVaultProtocolState().issueServerShare(
      'user-1',
      'workspace-1',
      'device-1',
    ),
  ).toBeUndefined();
});
