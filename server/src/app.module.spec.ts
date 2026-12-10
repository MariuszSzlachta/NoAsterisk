import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from '@server/app/app.controller';
import { AppModule } from '@server/app.module';

describe('AppModule', () => {
  it('registers the root endpoint through its feature module', async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    const controller = moduleRef.get<AppController>(AppController);

    expect(controller.getHello()).toBe('Hello World!');

    await moduleRef.close();
  });
});
