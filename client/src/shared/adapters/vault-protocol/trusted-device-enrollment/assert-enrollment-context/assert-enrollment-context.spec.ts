import { describe, expect, it } from 'vitest';

import { assertEnrollmentContext } from '#shared/adapters/vault-protocol/trusted-device-enrollment/assert-enrollment-context';
import type { EnrollmentContext } from '#shared/adapters/vault-protocol/trusted-device-enrollment/types';

const VALID_CONTEXT: EnrollmentContext = {
  accountId: 'account-1',
  workspaceId: 'workspace-1',
  vaultId: 'vault-1',
  keyId: 'key-1',
  oldDeviceId: 'old-device-1',
  newDeviceId: 'new-device-1',
};

describe('assertEnrollmentContext', () => {
  it('accepts a context with bounded identifiers', () => {
    expect(() => {
      assertEnrollmentContext(VALID_CONTEXT);
    }).not.toThrow();
  });
});
