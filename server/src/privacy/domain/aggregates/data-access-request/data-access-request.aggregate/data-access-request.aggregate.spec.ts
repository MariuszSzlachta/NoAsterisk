import { DataAccessRequest } from '@privacy/domain/aggregates/data-access-request';
import { openRequestFixture } from '@privacy/domain/test-support/open-request-fixture';

describe('DataAccessRequest aggregate unit', () => {
  it('opens and advances a request while keeping snapshots independent', () => {
    const request = openRequestFixture();
    const record = request.record;
    const next = request.beginVerification();

    expect(next.record).toMatchObject({ state: 'Verification', version: 2 });
    expect(request.record).toEqual(record);
    expect(new DataAccessRequest(next.record).record).toEqual(next.record);
  });
});
