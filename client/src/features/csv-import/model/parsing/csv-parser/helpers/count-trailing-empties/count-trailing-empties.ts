export const countTrailingEmpties = (arr: readonly string[]): number =>
  [...arr].toReversed().findIndex((s) => s !== '');
