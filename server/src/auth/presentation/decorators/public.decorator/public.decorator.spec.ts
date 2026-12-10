import {
  IS_PUBLIC_KEY,
  Public,
} from '@auth/presentation/decorators/public.decorator';

describe('Public', () => {
  it('marks a controller as public', () => {
    @Public()
    class PublicController {}

    expect(Reflect.getMetadata(IS_PUBLIC_KEY, PublicController)).toBe(true);
  });
});
