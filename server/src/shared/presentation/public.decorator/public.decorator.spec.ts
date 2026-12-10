import { Public } from '@shared/presentation/public.decorator';

describe('Public', () => {
  it('sets the existing public route metadata', () => {
    @Public()
    class PublicController {}

    expect(Reflect.getMetadata('isPublic', PublicController)).toBe(true);
  });
});
