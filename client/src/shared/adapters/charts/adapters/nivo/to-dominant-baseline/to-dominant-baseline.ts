export const toDominantBaseline = (
  value: string | number | undefined,
): React.SVGAttributes<SVGTextElement>['dominantBaseline'] => {
  const allowed = new Set([
    'auto',
    'use-script',
    'no-change',
    'reset-size',
    'ideographic',
    'alphabetic',
    'hanging',
    'mathematical',
    'central',
    'middle',
    'text-after-edge',
    'text-before-edge',
  ]);
  if (typeof value !== 'string' || !allowed.has(value)) {
    return 'auto';
  }

  if (
    value === 'auto' ||
    value === 'use-script' ||
    value === 'no-change' ||
    value === 'reset-size' ||
    value === 'ideographic' ||
    value === 'alphabetic' ||
    value === 'hanging' ||
    value === 'mathematical' ||
    value === 'central' ||
    value === 'middle' ||
    value === 'text-after-edge' ||
    value === 'text-before-edge'
  ) {
    return value;
  }

  return 'auto';
};
