import { handler } from '@transactions/application/__test-helpers__/get-transactions-paged-handler-fixture/handler';
import { repo } from '@transactions/application/__test-helpers__/get-transactions-paged-handler-fixture/repository';
import { buildTransaction } from '@transactions/application/__test-helpers__/transaction.builders';

describe('get-transactions-paged handler fixture', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('connects the handler to the fixture repository', async () => {
    repo.findPaged.mockResolvedValue({
      data: [buildTransaction()],
      meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
    });

    await handler.execute({
      workspaceId: 'workspace-a',
      paged: { page: { page: 1, limit: 10 } },
    });

    expect(repo.findPaged).toHaveBeenCalledWith('workspace-a', {
      page: { page: 1, limit: 10 },
    });
  });
});
