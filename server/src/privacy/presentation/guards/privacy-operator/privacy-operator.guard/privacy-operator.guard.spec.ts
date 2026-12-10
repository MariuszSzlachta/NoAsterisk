import { ExecutionContextHost } from '@nestjs/core/helpers/execution-context-host';
import { PrivacyOperatorGuard } from '@privacy/presentation/guards/privacy-operator';

describe('PrivacyOperatorGuard', () => {
  const guard = new PrivacyOperatorGuard(new Set(['approved-operator']));

  it.each([
    [{}, false],
    [{ user: { userId: 'approved-operator', role: 'Member' } }, false],
    [{ user: { userId: 'other-operator', role: 'Superuser' } }, false],
    [{ user: { userId: 'approved-operator', role: 'Superuser' } }, true],
  ])(
    'requires authenticated superuser role and explicit allowlisting',
    (request, allowed) => {
      expect(guard.canActivate(new ExecutionContextHost([request]))).toBe(
        allowed,
      );
    },
  );
});
