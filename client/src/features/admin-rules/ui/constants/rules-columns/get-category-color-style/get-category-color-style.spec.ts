import { expectTypeOf, it } from 'vitest';

import { getCategoryColorStyle } from '#features/admin-rules/ui/constants/rules-columns/get-category-color-style';

it('exposes a CSS style result', () => {
  expectTypeOf(getCategoryColorStyle).returns.toExtend<React.CSSProperties>();
});
