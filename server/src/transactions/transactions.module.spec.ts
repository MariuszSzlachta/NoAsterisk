import { MODULE_METADATA } from '@nestjs/common/constants';
import { CATEGORY_USAGE_PORT } from '@categories/application/ports/category-usage.port';
import { TRANSACTION_REPOSITORY } from '@transactions/application/ports/transaction.repository';
import { TransactionsModule } from '@transactions/transactions.module';

describe('TransactionsModule', () => {
  it('exports the transaction and category usage ports', () => {
    expect(
      Reflect.getMetadata(MODULE_METADATA.EXPORTS, TransactionsModule),
    ).toEqual(
      expect.arrayContaining([TRANSACTION_REPOSITORY, CATEGORY_USAGE_PORT]),
    );
  });
});
