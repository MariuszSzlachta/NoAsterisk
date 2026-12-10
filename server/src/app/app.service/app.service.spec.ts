import { AppService } from '@server/app/app.service';

describe('AppService', () => {
  describe('getHello', () => {
    it('returns the greeting used by the root endpoint', () => {
      expect(new AppService().getHello()).toBe('Hello World!');
    });
  });
});
