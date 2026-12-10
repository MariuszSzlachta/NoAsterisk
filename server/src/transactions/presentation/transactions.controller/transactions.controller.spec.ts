import 'reflect-metadata';
import { RequestMethod } from '@nestjs/common';
import { TransactionsController } from '@transactions/presentation/transactions.controller';

describe('TransactionsController routes', () => {
  it('registers the supported transaction routes', () => {
    const prototype = TransactionsController.prototype;

    expect(Reflect.getMetadata('path', TransactionsController)).toBe(
      'transactions',
    );
    expect(Reflect.getMetadata('method', prototype.create)).toBe(
      RequestMethod.POST,
    );
    expect(Reflect.getMetadata('method', prototype.findPaged)).toBe(
      RequestMethod.GET,
    );
    expect(Reflect.getMetadata('method', prototype.findById)).toBe(
      RequestMethod.GET,
    );
    expect(Reflect.getMetadata('method', prototype.update)).toBe(
      RequestMethod.PUT,
    );
    expect(Reflect.getMetadata('method', prototype.delete)).toBe(
      RequestMethod.DELETE,
    );
  });
});
