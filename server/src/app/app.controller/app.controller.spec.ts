import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from '@server/app/app.controller';
import { AppService } from '@server/app/app.service';

describe('AppController', () => {
  describe('root', () => {
    it('should return "Hello World!"', async () => {
      const app: TestingModule = await Test.createTestingModule({
        controllers: [AppController],
        providers: [AppService],
      }).compile();
      const appController = app.get<AppController>(AppController);

      expect(appController.getHello()).toBe('Hello World!');

      await app.close();
    });
  });
});
