import { GetTransactionByIdHandler } from '@transactions/application/queries/get-transaction-by-id.handler';
import { repo } from '@transactions/application/__test-helpers__/get-transaction-by-id-handler-fixture/repository';

export const handler = new GetTransactionByIdHandler(repo);
