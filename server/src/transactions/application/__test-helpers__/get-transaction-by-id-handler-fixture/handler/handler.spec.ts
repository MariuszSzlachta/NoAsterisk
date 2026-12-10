import { handler } from '@transactions/application/__test-helpers__/get-transaction-by-id-handler-fixture/handler';
import { repo } from '@transactions/application/__test-helpers__/get-transaction-by-id-handler-fixture/repository';
import { buildTransaction } from '@transactions/application/__test-helpers__/transaction.builders';

describe('get-transaction-by-id handler fixture', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('connects the handler to the fixture repository', async () => {
    const transaction = buildTransaction({ id: 'fixture-transaction' });
    repo.findById.mockResolvedValue(transaction);

    const result = await handler.execute({
      id: 'fixture-transaction',
      workspaceId: transaction.workspaceId,
    });

    expect(repo.findById).toHaveBeenCalledWith('fixture-transaction');
    expect(result.id).toBe('fixture-transaction');
  });
});
