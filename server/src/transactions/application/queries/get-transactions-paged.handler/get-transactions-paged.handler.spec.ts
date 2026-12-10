import type { GetTransactionsPagedQuery } from '@transactions/application/queries/get-transactions-paged.handler';
import { SortDirection } from '@shared/application/types/paged-query.types/sort-direction';
import { buildTransaction } from '@transactions/application/__test-helpers__/transaction.builders';
import { handler } from '@transactions/application/__test-helpers__/get-transactions-paged-handler-fixture/handler';
import { repo } from '@transactions/application/__test-helpers__/get-transactions-paged-handler-fixture/repository';

describe('GetTransactionsPagedHandler', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('forwards the scoped page query and maps each result while retaining metadata', async () => {
    const first = buildTransaction({ id: 'tx-1', amount: 125 });
    const second = buildTransaction({ id: 'tx-2', amount: 250 });
    const meta = { page: 2, limit: 10, total: 11, totalPages: 2 };
    const paged: GetTransactionsPagedQuery['paged'] = {
      page: { page: 2, limit: 10 },
      sort: { field: 'date', direction: SortDirection.Desc },
      filter: {},
    };
    repo.findPaged.mockResolvedValue({ data: [first, second], meta });

    const result = await handler.execute({ workspaceId: 'workspace-a', paged });

    expect(repo.findPaged).toHaveBeenCalledWith('workspace-a', paged);
    expect(result.data.map(({ id }) => id)).toEqual(['tx-1', 'tx-2']);
    expect(result.meta).toBe(meta);
  });
});
