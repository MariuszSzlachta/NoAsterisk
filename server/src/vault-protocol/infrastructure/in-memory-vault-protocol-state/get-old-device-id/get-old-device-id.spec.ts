import { getOldDeviceId } from '@vault-protocol/infrastructure/in-memory-vault-protocol-state/get-old-device-id';

it('returns a string old device identifier from an object proof', () => {
  expect(getOldDeviceId({ oldDeviceId: 'device-1' })).toBe('device-1');
});

it('returns no identifier when a proof lacks a string old device id', () => {
  expect(getOldDeviceId(null)).toBeUndefined();
  expect(getOldDeviceId([])).toBeUndefined();
  expect(getOldDeviceId({})).toBeUndefined();
  expect(getOldDeviceId({ oldDeviceId: 1 })).toBeUndefined();
  expect(getOldDeviceId(undefined)).toBeUndefined();
});
