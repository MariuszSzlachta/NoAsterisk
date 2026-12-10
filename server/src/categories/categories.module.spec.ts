import { MODULE_METADATA } from '@nestjs/common/constants';
import { CATEGORY_REPOSITORY } from '@categories/application/ports/category.repository';
import { CategoriesModule } from '@categories/categories.module';

describe('CategoriesModule', () => {
  it('exports the category repository for transaction consumers', () => {
    expect(
      Reflect.getMetadata(MODULE_METADATA.EXPORTS, CategoriesModule),
    ).toContain(CATEGORY_REPOSITORY);
  });
});
