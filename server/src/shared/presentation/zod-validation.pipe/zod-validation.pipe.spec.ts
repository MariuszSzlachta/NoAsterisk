import { BadRequestException } from '@nestjs/common';
import { z } from 'zod';
import { ZodValidationPipe } from '@shared/presentation/zod-validation.pipe';

describe('ZodValidationPipe', () => {
  it('returns the parsed value', () => {
    const pipe = new ZodValidationPipe(z.object({ name: z.string() }));

    expect(pipe.transform({ name: 'Budget' })).toEqual({ name: 'Budget' });
  });

  it('maps Zod issues to the existing bad request response', () => {
    const pipe = new ZodValidationPipe(
      z.object({
        name: z.string().min(3),
        amount: z.number(),
      }),
    );
    const exception = (() => {
      try {
        pipe.transform({ name: '', amount: 'invalid' });
      } catch (error) {
        if (error instanceof BadRequestException) {
          return error;
        }

        throw error;
      }

      throw new Error('Expected validation to fail');
    })();

    expect(exception.getStatus()).toBe(400);
    expect(exception.getResponse()).toEqual({
      message: 'Validation failed',
      fields: ['name', 'amount'],
    });
  });
});
