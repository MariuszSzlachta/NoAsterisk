import { getOldEnrollmentDeviceId } from '@vault-protocol/infrastructure/get-old-enrollment-device-id';
import type { JsonValue } from '@shared/types/json-value';

describe('getOldEnrollmentDeviceId', () => {
  it('returns a string old device id from a JSON object', () => {
    expect(getOldEnrollmentDeviceId({ oldDeviceId: 'old-device' })).toBe(
      'old-device',
    );
  });

  it.each<JsonValue | undefined>([
    undefined,
    null,
    [],
    'invalid',
    {},
    { oldDeviceId: 7 },
  ])(
    'returns undefined for a value without a string old device id',
    (proof) => {
      expect(getOldEnrollmentDeviceId(proof)).toBeUndefined();
    },
  );
});
