export const formatNivoBarLabel = (datum: {
  readonly value: number | null;
}): string => String(datum.value);
