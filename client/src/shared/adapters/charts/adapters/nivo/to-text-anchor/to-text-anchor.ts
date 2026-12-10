export const toTextAnchor = (
  value: string | undefined,
): React.SVGAttributes<SVGTextElement>['textAnchor'] => {
  if (value === 'start' || value === 'middle' || value === 'end') {
    return value;
  }

  return 'start';
};
