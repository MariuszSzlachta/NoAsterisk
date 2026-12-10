/**
 * Narrows the container shape without discarding known input fields. Property
 * values remain unknown because this guard does not validate any key or value.
 */
export const isRecord = <TValue>(
  value: TValue,
): value is TValue & Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
