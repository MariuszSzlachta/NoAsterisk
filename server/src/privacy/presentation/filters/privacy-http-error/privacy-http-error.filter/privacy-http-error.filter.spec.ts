import { BadRequestException } from '@nestjs/common';
import { ExecutionContextHost } from '@nestjs/core/helpers/execution-context-host';
import { DomainError } from '@budget/domain';
import { PrivacyHttpErrorFilter } from '@privacy/presentation/filters/privacy-http-error';
import { PrivacyWorkflowError } from '@privacy/application/errors/privacy-workflow-error';

describe('PrivacyHttpErrorFilter', () => {
  it.each([
    [new BadRequestException('submitted private data'), 400, 'InvalidRequest'],
    [new DomainError('private case details'), 409, 'Conflict'],
    [new PrivacyWorkflowError('Conflict'), 409, 'Conflict'],
    [new PrivacyWorkflowError('Denied'), 404, 'Denied'],
    [new PrivacyWorkflowError('NotFound'), 404, 'NotFound'],
    [new PrivacyWorkflowError('Unavailable'), 503, 'Unavailable'],
    [new Error('private database details'), 503, 'Unavailable'],
    ['unexpected thrown value', 503, 'Unavailable'],
  ])(
    'returns sanitized error code and no-store for %s',
    (error, status, code) => {
      const json = jest.fn();
      const response = {
        header: jest.fn(),
        status: jest.fn().mockReturnValue({ json }),
      };
      new PrivacyHttpErrorFilter().catch(
        error,
        new ExecutionContextHost([{}, response]),
      );
      expect(response.header).toHaveBeenCalledWith('Cache-Control', 'no-store');
      expect(response.status).toHaveBeenCalledWith(status);
      expect(json).toHaveBeenCalledWith({ code });
    },
  );
});
