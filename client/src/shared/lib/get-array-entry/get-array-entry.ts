export const getArrayEntry = <T>(values: readonly T[], index: number): T => {
  const value = values[index];

  if (value === undefined) {
    throw new RangeError(`Array index ${String(index)} is out of bounds`);
  }

  return value;
};
