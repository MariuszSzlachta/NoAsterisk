import { deviceKey } from '@vault-protocol/infrastructure/in-memory-vault-protocol-state/device-key';

it('combines the account, workspace and device identifiers', () => {
  expect(deviceKey('user-1', 'workspace-1', 'device-1')).toBe(
    'user-1:workspace-1:device-1',
  );
});
