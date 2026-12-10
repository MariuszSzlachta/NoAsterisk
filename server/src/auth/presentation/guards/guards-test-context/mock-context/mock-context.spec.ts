import type { CurrentUserPayload } from '@shared/auth/current-user';
import { createMockContext } from '@auth/presentation/guards/guards-test-context/mock-context';

describe('createMockContext', () => {
  it('creates an HTTP context with the supplied request data', () => {
    const user: CurrentUserPayload = {
      userId: 'user-1',
      workspaceId: 'workspace-1',
      role: 'Member',
    };
    const context = createMockContext({ authorization: 'Bearer token' }, user);
    const request = context.switchToHttp().getRequest<{
      readonly headers: Record<string, string>;
      readonly user?: CurrentUserPayload;
    }>();

    expect(context.getType()).toBe('http');
    expect(request).toEqual({
      headers: { authorization: 'Bearer token' },
      user,
    });
  });
});
