import { changeDeliverySchema } from '@privacy/presentation/schemas/change-delivery';

describe('changeDeliverySchema', () => {
  it('accepts a grant and a revoke command', () => {
    expect(
      changeDeliverySchema.safeParse({
        expectedVersion: 1,
        change: {
          kind: 'Grant',
          idempotencyKey: '123e4567-e89b-12d3-a456-426614174000',
        },
      }).success,
    ).toBe(true);
    expect(
      changeDeliverySchema.safeParse({
        expectedVersion: 2,
        change: { kind: 'Revoke' },
      }).success,
    ).toBe(true);
  });

  it('rejects unknown fields and a grant without its idempotency key', () => {
    expect(
      changeDeliverySchema.safeParse({
        expectedVersion: 1,
        change: { kind: 'Grant' },
      }).success,
    ).toBe(false);
    expect(
      changeDeliverySchema.safeParse({
        expectedVersion: 1,
        change: { kind: 'Revoke' },
        extra: true,
      }).success,
    ).toBe(false);
  });
});
