import { Test } from '@nestjs/testing';
import { DatabaseModule } from '@shared/infrastructure/database/database.module';
import {
  DATABASE_POOL,
  DRIZZLE,
} from '@shared/infrastructure/database/database.tokens';

describe('DatabaseModule', () => {
  it('closes the configured pool when the module shuts down', async () => {
    const pool = { end: jest.fn().mockResolvedValue(undefined) };
    const moduleRef = await Test.createTestingModule({
      imports: [DatabaseModule],
    })
      .overrideProvider(DATABASE_POOL)
      .useValue(pool)
      .overrideProvider(DRIZZLE)
      .useValue({})
      .compile();

    await moduleRef.close();

    expect(pool.end).toHaveBeenCalledTimes(1);
  });
});
