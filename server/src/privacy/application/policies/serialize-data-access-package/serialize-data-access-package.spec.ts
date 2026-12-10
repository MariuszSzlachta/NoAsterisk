import { serializeDataAccessPackage } from '@privacy/application/policies/serialize-data-access-package';
import { openRequestFixture } from '@privacy/domain/test-support/open-request-fixture';
import type { PrepareDataAccessPackageCommand } from '@privacy/application/commands/prepare-data-access-package/types';

describe('serializeDataAccessPackage', () => {
  it('serializes a refusal without retaining data or external extracts', () => {
    const request = openRequestFixture();
    const command: PrepareDataAccessPackageCommand = {
      id: request.record.id,
      actorRef: 'operator-1',
      expectedVersion: request.record.version,
      idempotencyKey: 'attempt-1',
      decision: { kind: 'Refused', reason: 'No legal basis' },
      disclosure: {
        confirmation: 'Undetermined',
        purposes: [],
        categories: [],
        recipients: [],
        retention: [],
        rights: 'Contact the privacy mailbox.',
        complaintAndRemedy: 'Contact the supervisory authority.',
        origins: [],
        automatedDecisions: 'None',
        transferSafeguards: 'Not applicable',
      },
      extracts: [],
    };

    const serialized = serializeDataAccessPackage(request, command, []);

    expect(serialized).toContain('"decision": {');
    expect(serialized).toContain('"kind": "Refused"');
    expect(serialized).toContain('"limitations": []');
    expect(serialized).toContain('"sourceChecks": []');
    expect(serialized).toContain('"externalData": []');
  });
});
