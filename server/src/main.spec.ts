import { AppModule } from '@server/app.module';

describe('server entrypoint', () => {
  it('passes the application module to bootstrap and listens on the configured port', async () => {
    const mockListen = jest.fn();
    const mockCreateApp = jest.fn().mockResolvedValue({ listen: mockListen });
    jest.doMock('@server/app-bootstrap', () => ({
      createApp: mockCreateApp,
    }));
    jest.replaceProperty(process, 'env', {
      ...process.env,
      PORT: '4317',
    });

    await import('@server/main');
    await Promise.resolve();

    expect(mockCreateApp).toHaveBeenCalledWith(AppModule);
    expect(mockListen).toHaveBeenCalledWith('4317');
  });
});
