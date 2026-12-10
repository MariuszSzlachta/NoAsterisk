import { mapAccessRequestWrite } from '@privacy/infrastructure/mappers/map-access-request-write';
import { openRequestFixture } from '@privacy/domain/test-support/open-request-fixture';

describe('mapAccessRequestWrite', () => {
  it('does not set a purge date for an open case', () => {
    const request = openRequestFixture();
    const write = mapAccessRequestWrite(request);

    expect(write).toMatchObject({
      id: request.record.id,
      version: request.record.version,
      record: request.record,
    });
    expect(write.purgeAt).toBeUndefined();
  });
});
