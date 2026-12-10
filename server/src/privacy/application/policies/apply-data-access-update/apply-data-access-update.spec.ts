import { applyDataAccessUpdate } from '@privacy/application/policies/apply-data-access-update';
import { openRequestFixture } from '@privacy/domain/test-support/open-request-fixture';

describe('applyDataAccessUpdate', () => {
  it('applies the verification transition without mutating the current request', () => {
    const request = openRequestFixture();
    const updated = applyDataAccessUpdate(
      request,
      { action: 'BeginVerification' },
      'operator-1',
      '2026-02-03T10:00:00.000Z',
    );

    expect(updated.record).toMatchObject({
      state: 'Verification',
      version: 2,
    });
    expect(request.record).toMatchObject({ state: 'Received', version: 1 });
  });
});
