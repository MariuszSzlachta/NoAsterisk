import { afterEach, describe, expect, it, vi } from 'vitest';

import { createPersistenceChannel } from '#shared/adapters/persistence/session/persistence-channel';

describe('createPersistenceChannel', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('broadcasts messages and invalidates only for recognized message types', () => {
    const channelInstance = Object.assign(new EventTarget(), {
      name: 'budgetflow-encrypted-persistence',
      postMessage: vi.fn<(message: { readonly type: string }) => void>(),
    });
    const broadcastChannelConstructor = vi.fn<() => typeof channelInstance>(
      () => channelInstance,
    );
    vi.stubGlobal('BroadcastChannel', broadcastChannelConstructor);
    const onInvalidation = vi.fn<() => void>();
    const channel = createPersistenceChannel(onInvalidation);

    channel.broadcast('session-locked');
    channelInstance.dispatchEvent(
      new MessageEvent('message', { data: { type: 'unrelated' } }),
    );
    channelInstance.dispatchEvent(new MessageEvent('message', { data: null }));
    expect(onInvalidation).not.toHaveBeenCalled();

    channelInstance.dispatchEvent(
      new MessageEvent('message', { data: { type: 'database-deleted' } }),
    );
    expect(onInvalidation).toHaveBeenCalledOnce();
    expect(channelInstance.name).toBe('budgetflow-encrypted-persistence');
    expect(channelInstance.postMessage).toHaveBeenCalledWith({
      type: 'session-locked',
    });
  });
});
