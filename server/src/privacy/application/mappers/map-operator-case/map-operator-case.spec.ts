import { mapOperatorCase } from '@privacy/application/mappers/map-operator-case';
import { openRequestFixture } from '@privacy/domain/test-support/open-request-fixture';

describe('mapOperatorCase', () => {
  it('projects an open request with its operator workflow details', () => {
    const request = openRequestFixture();

    expect(mapOperatorCase(request)).toMatchObject({
      id: request.record.id,
      state: 'Received',
      receivedAt: request.record.receivedAt,
      openedAt: request.record.openedAt,
      scope: ['Mail'],
      deadline: request.deadline,
    });
  });
});
