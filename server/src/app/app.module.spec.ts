import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from '@server/app/app.controller';
import { RootEndpointModule } from '@server/app/app.module';

describe('RootEndpointModule', () => {
  it('registers the root controller with its service provider', async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      imports: [RootEndpointModule],
    }).compile();
    const controller = moduleRef.get<AppController>(AppController);

    expect(controller.getHello()).toBe('Hello World!');

    await moduleRef.close();
  });
});
