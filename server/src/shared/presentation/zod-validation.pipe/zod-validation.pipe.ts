import { PipeTransform, BadRequestException } from '@nestjs/common';
import { z } from 'zod';

// Request payloads stay untrusted until this schema validates their shape.
type ZodValidationInput<T> = Parameters<z.ZodType<T>['safeParse']>[0];

export class ZodValidationPipe<T> implements PipeTransform<
  ZodValidationInput<T>,
  T
> {
  constructor(private readonly schema: z.ZodType<T>) {}

  transform(value: ZodValidationInput<T>): T {
    const result = this.schema.safeParse(value);
    if (!result.success) {
      const fields = [
        ...new Set(result.error.issues.map((i) => String(i.path[0]))),
      ];
      throw new BadRequestException({
        message: 'Validation failed',
        fields,
      });
    }

    return result.data;
  }
}
