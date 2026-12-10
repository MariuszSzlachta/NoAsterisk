import { GetTransactionsPagedHandler } from '@transactions/application/queries/get-transactions-paged.handler';
import { repo } from '@transactions/application/__test-helpers__/get-transactions-paged-handler-fixture/repository';

export const handler = new GetTransactionsPagedHandler(repo);
